<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow, noarchive');

const MAX_PARTICIPANTS = 3;
const ACTIVE_WINDOW = 120;
const CALL_WINDOW = 25;
const MAX_MESSAGES = 500;
const MESSAGE_RETENTION = 2592000;
const MAX_IMAGE_SIZE = 10485760;
const MAX_AUDIO_SIZE = 15728640;

function respond(array $payload, int $status = 200): never {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function input(): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') return $_POST;
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : $_POST;
}
function clean_text(string $value, int $max): string {
    $value = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $value) ?? '');
    return function_exists('mb_substr') ? mb_substr($value, 0, $max, 'UTF-8') : substr($value, 0, $max);
}
function text_length(string $value): int { return function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : strlen($value); }
function text_lower(string $value): string { return function_exists('mb_strtolower') ? mb_strtolower($value, 'UTF-8') : strtolower($value); }
function valid_client_id(string $value): bool { return (bool) preg_match('/^[a-f0-9-]{20,50}$/i', $value); }
function empty_state(): array { return ['participants' => [], 'messages' => [], 'rate_limits' => [], 'call_members' => [], 'call_signals' => [], 'music' => ['current'=>null,'queue'=>[],'votes'=>[]]]; }
function normalize(array $state): array {
    $now = time(); $state += empty_state();
    $state['participants'] = array_values(array_filter(is_array($state['participants']) ? $state['participants'] : [], fn($p) => is_array($p) && isset($p['last_seen']) && $now - (int)$p['last_seen'] <= ACTIVE_WINDOW));
    $state['messages'] = array_values(array_slice(array_filter(is_array($state['messages']) ? $state['messages'] : [], fn($m) => is_array($m) && isset($m['timestamp']) && $now - (int)$m['timestamp'] <= MESSAGE_RETENTION), -MAX_MESSAGES));
    $state['rate_limits'] = array_filter(is_array($state['rate_limits']) ? $state['rate_limits'] : [], fn($t) => $now - (int)$t <= 10);
    $activeIds = array_column($state['participants'], 'id');
    $state['call_members'] = array_values(array_filter(is_array($state['call_members']) ? $state['call_members'] : [], fn($p) => is_array($p) && in_array($p['id'] ?? '', $activeIds, true) && $now - (int)($p['last_seen'] ?? 0) <= CALL_WINDOW));
    $state['call_signals'] = array_values(array_filter(is_array($state['call_signals']) ? $state['call_signals'] : [], fn($s) => is_array($s) && $now - (int)($s['timestamp'] ?? 0) <= 60));
    if (!is_array($state['music'] ?? null)) $state['music']=['current'=>null,'queue'=>[],'votes'=>[]];
    $state['music'] += ['current'=>null,'queue'=>[],'votes'=>[]];
    $state['music']['queue']=array_values(array_slice(is_array($state['music']['queue'])?$state['music']['queue']:[],0,20));
    $state['music']['votes']=array_values(array_intersect(is_array($state['music']['votes'])?$state['music']['votes']:[],$activeIds));
    return $state;
}
function public_music(array $state): array {
    $count=count($state['participants']); $required=max(1,intdiv($count,2)+1);
    return ['current'=>$state['music']['current'],'queue'=>$state['music']['queue'],'vote_count'=>count($state['music']['votes']),'votes'=>$state['music']['votes'],'required_votes'=>$required];
}
function public_message(array $m): array {
    return ['id'=>$m['id'],'client_id'=>$m['client_id'],'name'=>$m['name'],'text'=>$m['text']??'','type'=>$m['type']??'text','sticker_id'=>$m['sticker_id']??null,'media_path'=>$m['media_path']??null,'media_mime'=>$m['media_mime']??null,'sticker_label'=>$m['sticker_label']??null,'reply'=>$m['reply']??null,'created_at'=>$m['created_at']];
}
function public_state(array $state, ?string $after = null): array {
    $messages = $state['messages'];
    if ($after !== null && $after !== '') {
        $seen = false; $filtered = [];
        foreach ($messages as $message) { if ($seen) $filtered[] = $message; if (($message['id']??'') === $after) $seen = true; }
        if ($seen) $messages = $filtered;
    }
    return ['participants'=>array_map(fn($p)=>['id'=>$p['id'],'name'=>$p['name']],$state['participants']),'call_members'=>array_map(fn($p)=>['id'=>$p['id'],'name'=>$p['name']],$state['call_members']),'music'=>public_music($state),'messages'=>array_map('public_message',$messages)];
}
function active_sender(array &$state, string $clientId): ?array {
    foreach ($state['participants'] as &$person) {
        if ($person['id'] === $clientId) { $person['last_seen']=time(); $sender=$person; unset($person); return $sender; }
    }
    unset($person); return null;
}
function media_directory(): string {
    $dir=__DIR__.DIRECTORY_SEPARATOR.'media';
    if (!is_dir($dir) && !mkdir($dir,0775,true) && !is_dir($dir)) throw new RuntimeException('O armazenamento de arquivos não está disponível.');
    return $dir;
}
function call_member_index(array $state, string $id): ?int {
    foreach ($state['call_members'] as $i=>$p) if (($p['id']??'')===$id) return $i;
    return null;
}
function youtube_id(string $url): ?string {
    $parts=parse_url(trim($url)); if (!is_array($parts)) return null;
    $host=text_lower((string)($parts['host']??'')); $host=preg_replace('/^www\./','',$host)??$host; $path=(string)($parts['path']??'');
    if ($host==='youtu.be' && preg_match('#^/([A-Za-z0-9_-]{11})#',$path,$m)) return $m[1];
    if ($host!=='youtube.com' && !str_ends_with($host,'.youtube.com')) return null;
    if ($path==='/watch') { parse_str((string)($parts['query']??''),$query); $id=(string)($query['v']??''); return preg_match('/^[A-Za-z0-9_-]{11}$/',$id)?$id:null; }
    if (preg_match('#^/(?:shorts|embed)/([A-Za-z0-9_-]{11})#',$path,$m)) return $m[1];
    return null;
}
function advance_music(array &$state): void {
    $next=array_shift($state['music']['queue']);
    if (is_array($next)) { $next['started_at']=time(); $state['music']['current']=$next; }
    else $state['music']['current']=null;
    $state['music']['votes']=[];
}

$storageDir=__DIR__.DIRECTORY_SEPARATOR.'storage';
if (!is_dir($storageDir) && !mkdir($storageDir,0775,true) && !is_dir($storageDir)) respond(['ok'=>false,'error'=>'O armazenamento do chat não está disponível.'],500);
$handle=fopen($storageDir.DIRECTORY_SEPARATOR.'chat.json','c+');
if ($handle===false || !flock($handle,LOCK_EX)) respond(['ok'=>false,'error'=>'Não foi possível acessar o chat agora.'],500);

try {
    rewind($handle); $raw=stream_get_contents($handle); $decoded=$raw?json_decode($raw,true):null;
    $state=normalize(is_array($decoded)?$decoded:empty_state());
    $action=(string)($_GET['action']??'state'); $data=input(); $changed=false; $response=[]; $status=200;

    if ($action==='join') {
        $clientId=clean_text((string)($data['client_id']??''),50); $name=clean_text((string)($data['name']??''),30);
        if (!valid_client_id($clientId)) throw new InvalidArgumentException('Identificação do navegador inválida.');
        if (text_length($name)<2) throw new InvalidArgumentException('Digite um nome com pelo menos 2 caracteres.');
        $existing=null;
        foreach ($state['participants'] as $i=>$p) { if ($p['id']===$clientId) $existing=$i; if ($p['id']!==$clientId && text_lower($p['name'])===text_lower($name)) throw new RuntimeException('Esse nome já está sendo usado na conversa.'); }
        if ($existing===null && count($state['participants'])>=MAX_PARTICIPANTS) throw new RuntimeException('A conversa já está com os três lugares ocupados.');
        $person=['id'=>$clientId,'name'=>$name,'last_seen'=>time()]; if ($existing===null) $state['participants'][]=$person; else $state['participants'][$existing]=$person;
        $changed=true; $response=['ok'=>true,'me'=>['id'=>$clientId,'name'=>$name]]+public_state($state);
    } elseif ($action==='state') {
        $clientId=clean_text((string)($_GET['client_id']??''),50); $after=clean_text((string)($_GET['after']??''),50);
        if (active_sender($state,$clientId)===null) throw new RuntimeException('Sua sessão expirou. Entre novamente.');
        $changed=true; $response=['ok'=>true]+public_state($state,$after);
    } elseif ($action==='upload') {
        $clientId=clean_text((string)($_POST['client_id']??''),50); $kind=clean_text((string)($_POST['kind']??''),20);
        if (active_sender($state,$clientId)===null) throw new RuntimeException('Sua sessão expirou. Entre novamente.');
        if (!isset($_FILES['file']) || !is_array($_FILES['file'])) throw new InvalidArgumentException('Selecione um arquivo para enviar.');
        $upload=$_FILES['file']; if (($upload['error']??UPLOAD_ERR_NO_FILE)!==UPLOAD_ERR_OK) throw new InvalidArgumentException('Não foi possível receber esse arquivo.');
        $size=(int)($upload['size']??0); $temporary=(string)($upload['tmp_name']??'');
        if ($size<1 || !is_uploaded_file($temporary)) throw new InvalidArgumentException('Arquivo inválido.');
        $mime=(new finfo(FILEINFO_MIME_TYPE))->file($temporary)?:'';
        $images=['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp','image/gif'=>'gif'];
        $audios=['audio/webm'=>'webm','video/webm'=>'webm','audio/ogg'=>'ogg','audio/mpeg'=>'mp3','audio/mp4'=>'m4a','audio/x-m4a'=>'m4a','audio/wav'=>'wav','audio/x-wav'=>'wav'];
        if (in_array($kind,['image','sticker'],true)) { if (!isset($images[$mime])) throw new InvalidArgumentException('Use uma imagem JPG, PNG, WEBP ou GIF.'); if ($size>MAX_IMAGE_SIZE) throw new InvalidArgumentException('A imagem deve ter no máximo 10 MB.'); $ext=$images[$mime]; }
        elseif ($kind==='audio') { if (!isset($audios[$mime])) throw new InvalidArgumentException('Formato de áudio não suportado.'); if ($size>MAX_AUDIO_SIZE) throw new InvalidArgumentException('O áudio deve ter no máximo 15 MB.'); $ext=$audios[$mime]; }
        else throw new InvalidArgumentException('Tipo de arquivo inválido.');
        $filename=bin2hex(random_bytes(16)).'.'.$ext;
        if (!move_uploaded_file($temporary,media_directory().DIRECTORY_SEPARATOR.$filename)) throw new RuntimeException('Não foi possível salvar o arquivo.');
        $changed=true; $response=['ok'=>true,'media_id'=>$filename,'media_path'=>'media/'.$filename,'mime'=>$mime];
    } elseif ($action==='message') {
        $clientId=clean_text((string)($data['client_id']??''),50); $type=clean_text((string)($data['type']??'text'),20); $text=clean_text((string)($data['text']??''),800);
        $stickerId=clean_text((string)($data['sticker_id']??''),20); $mediaId=clean_text((string)($data['media_id']??''),80); $mediaMime=clean_text((string)($data['media_mime']??''),60); $stickerLabel=clean_text((string)($data['sticker_label']??''),24); $replyTo=clean_text((string)($data['reply_to']??''),40); $mediaPath=null;
        $allowed=['amei','risada','valeu','uau','oi','boa','partiu','perfeito'];
        if ($type==='sticker') { if (!in_array($stickerId,$allowed,true)) throw new InvalidArgumentException('Figurinha inválida.'); $text=''; }
        elseif (in_array($type,['image','audio','custom_sticker'],true)) { if (!preg_match('/^[a-f0-9]{32}\.(?:jpg|png|webp|gif|webm|ogg|mp3|m4a|wav)$/',$mediaId) || !is_file(media_directory().DIRECTORY_SEPARATOR.$mediaId)) throw new InvalidArgumentException('Arquivo inválido.'); $mediaPath='media/'.$mediaId; $text=''; }
        else { $type='text'; $stickerId=''; if ($text==='') throw new InvalidArgumentException('A mensagem está vazia.'); }
        $sender=active_sender($state,$clientId); if ($sender===null) throw new RuntimeException('Sua sessão expirou. Entre novamente.');
        if (isset($state['rate_limits'][$clientId]) && microtime(true)-(float)$state['rate_limits'][$clientId]<.7) throw new RuntimeException('Aguarde um instante antes de enviar outra mensagem.');
        $reply=null;
        if ($replyTo!=='') foreach ($state['messages'] as $c) if (($c['id']??'')===$replyTo) { $summary=$c['text']??''; if ($summary==='') $summary=match($c['type']??''){ 'image'=>'📷 Foto','audio'=>'🎤 Áudio','custom_sticker'=>'Figurinha personalizada',default=>'Figurinha' }; $reply=['id'=>$c['id'],'name'=>$c['name'],'text'=>clean_text($summary,120)]; break; }
        $timestamp=time(); $message=['id'=>bin2hex(random_bytes(8)),'client_id'=>$clientId,'name'=>$sender['name'],'text'=>$text,'type'=>$type,'sticker_id'=>$stickerId!==''?$stickerId:null,'media_path'=>$mediaPath,'media_mime'=>$mediaMime!==''?$mediaMime:null,'sticker_label'=>$stickerLabel!==''?$stickerLabel:null,'reply'=>$reply,'created_at'=>gmdate('c',$timestamp),'timestamp'=>$timestamp];
        $state['messages'][]=$message; $state['messages']=array_slice($state['messages'],-MAX_MESSAGES); $state['rate_limits'][$clientId]=microtime(true); $changed=true; $response=['ok'=>true,'message'=>public_message($message)];
    } elseif ($action==='music_add') {
        $clientId=clean_text((string)($data['client_id']??''),50); $url=clean_text((string)($data['url']??''),500); $sender=active_sender($state,$clientId);
        if ($sender===null) throw new RuntimeException('Sua sessão expirou. Entre novamente.');
        $videoId=youtube_id($url); if ($videoId===null) throw new InvalidArgumentException('Cole um link válido de vídeo do YouTube.');
        $item=['id'=>bin2hex(random_bytes(8)),'video_id'=>$videoId,'url'=>'https://www.youtube.com/watch?v='.$videoId,'added_by'=>$sender['name'],'added_by_id'=>$clientId,'added_at'=>gmdate('c')];
        if ($state['music']['current']===null) { $item['started_at']=time(); $state['music']['current']=$item; $state['music']['votes']=[]; }
        else { if (count($state['music']['queue'])>=20) throw new RuntimeException('A fila de músicas está cheia.'); $state['music']['queue'][]=$item; }
        $changed=true; $response=['ok'=>true,'music'=>public_music($state)];
    } elseif ($action==='music_vote') {
        $clientId=clean_text((string)($data['client_id']??''),50); if (active_sender($state,$clientId)===null) throw new RuntimeException('Sua sessão expirou. Entre novamente.');
        if ($state['music']['current']===null) throw new RuntimeException('Não há música tocando agora.');
        if (!in_array($clientId,$state['music']['votes'],true)) $state['music']['votes'][]=$clientId;
        $required=max(1,intdiv(count($state['participants']),2)+1); $skipped=count($state['music']['votes'])>=$required; if ($skipped) advance_music($state);
        $changed=true; $response=['ok'=>true,'skipped'=>$skipped,'music'=>public_music($state)];
    } elseif ($action==='music_end') {
        $clientId=clean_text((string)($data['client_id']??''),50); $itemId=clean_text((string)($data['item_id']??''),40); if (active_sender($state,$clientId)===null) throw new RuntimeException('Sua sessão expirou. Entre novamente.');
        if (($state['music']['current']['id']??'')===$itemId) { advance_music($state); $changed=true; }
        $response=['ok'=>true,'music'=>public_music($state)];
    } elseif ($action==='call_join' || $action==='call_poll') {
        $clientId=clean_text((string)($data['client_id']??($_GET['client_id']??'')),50); $sender=active_sender($state,$clientId);
        if ($sender===null) throw new RuntimeException('Sua sessão expirou. Entre novamente.');
        $idx=call_member_index($state,$clientId); $member=['id'=>$clientId,'name'=>$sender['name'],'last_seen'=>time()]; if ($idx===null) $state['call_members'][]=$member; else $state['call_members'][$idx]=$member;
        $signals=[]; $remaining=[]; foreach ($state['call_signals'] as $signal) { if (($signal['to']??'')===$clientId) $signals[]=$signal; else $remaining[]=$signal; } $state['call_signals']=$remaining;
        $changed=true; $response=['ok'=>true,'call_members'=>array_map(fn($p)=>['id'=>$p['id'],'name'=>$p['name']],$state['call_members']),'signals'=>$signals];
    } elseif ($action==='call_signal') {
        $clientId=clean_text((string)($data['client_id']??''),50); $to=clean_text((string)($data['to']??''),50); $signal=$data['signal']??null;
        if (active_sender($state,$clientId)===null || call_member_index($state,$clientId)===null) throw new RuntimeException('Entre novamente na chamada.');
        if (call_member_index($state,$to)===null || !is_array($signal)) throw new InvalidArgumentException('Destino da chamada inválido.');
        $kind=clean_text((string)($signal['kind']??''),20); if (!in_array($kind,['offer','answer','candidate'],true)) throw new InvalidArgumentException('Sinal de chamada inválido.');
        $safe=['kind'=>$kind]; if ($kind==='candidate') $safe['candidate']=$signal['candidate']??null; else $safe['sdp']=$signal['sdp']??null;
        $state['call_signals'][]=['id'=>bin2hex(random_bytes(6)),'from'=>$clientId,'to'=>$to,'signal'=>$safe,'timestamp'=>time()]; $state['call_signals']=array_slice($state['call_signals'],-100); $changed=true; $response=['ok'=>true];
    } elseif ($action==='call_leave') {
        $clientId=clean_text((string)($data['client_id']??''),50); $state['call_members']=array_values(array_filter($state['call_members'],fn($p)=>$p['id']!==$clientId)); $state['call_signals']=array_values(array_filter($state['call_signals'],fn($s)=>($s['from']??'')!==$clientId && ($s['to']??'')!==$clientId)); $changed=true; $response=['ok'=>true];
    } elseif ($action==='leave') {
        $clientId=clean_text((string)($data['client_id']??''),50); $state['participants']=array_values(array_filter($state['participants'],fn($p)=>$p['id']!==$clientId)); $state['call_members']=array_values(array_filter($state['call_members'],fn($p)=>$p['id']!==$clientId)); unset($state['rate_limits'][$clientId]); $changed=true; $response=['ok'=>true];
    } else { $status=404; $response=['ok'=>false,'error'=>'Ação não encontrada.']; }

    if ($changed) { rewind($handle); ftruncate($handle,0); fwrite($handle,json_encode($state,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES)); fflush($handle); }
    flock($handle,LOCK_UN); fclose($handle); respond($response,$status);
} catch (InvalidArgumentException $e) { flock($handle,LOCK_UN); fclose($handle); respond(['ok'=>false,'error'=>$e->getMessage()],422); }
catch (RuntimeException $e) { flock($handle,LOCK_UN); fclose($handle); respond(['ok'=>false,'error'=>$e->getMessage()],409); }
catch (Throwable $e) { flock($handle,LOCK_UN); fclose($handle); respond(['ok'=>false,'error'=>'Erro interno no chat.'],500); }
