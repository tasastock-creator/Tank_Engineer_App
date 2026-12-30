package com.tasa.tankengineer;

import android.Manifest;
import android.app.Activity;
import android.app.KeyguardManager;
import android.speech.RecognizerIntent;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.AtomicFile;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import java.security.KeyStore;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;
import android.content.*;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.print.PrintManager;
import android.util.Base64;
import android.webkit.*;
import android.widget.Toast;
import android.view.View;
import android.view.WindowInsets;
import android.graphics.Color;
import java.io.*;
import java.util.*;
import java.util.concurrent.Executors;

public class MainActivity extends Activity {
 private static final String HOST="appassets.androidplatform.net", BASE="https://"+HOST+"/assets/";
 private static final int PICK=101, SAVE=102, GPS=103, LOCK=104, LOCK_ENABLE=105, LOCK_DISABLE=106, VOICE=107, REF=108;
 private WebView web,printView; private ValueCallback<Uri[]> chooser;
 private GeolocationPermissions.Callback geoCallback; private String geoOrigin;
 private String refPending; private byte[] pending; private boolean printing; private volatile boolean unlocked=false; private static final int VAULT_MAX=32*1024*1024;
 @Override public void onCreate(Bundle state){
  super.onCreate(state);
  getWindow().setStatusBarColor(Color.rgb(17,33,42));getWindow().setNavigationBarColor(Color.rgb(17,33,42));
  web=new WebView(this);
  // API 35 enforces edge-to-edge. Keep content out of status/nav bars and cutouts.
  web.setOnApplyWindowInsetsListener((v,insets)->{if(android.os.Build.VERSION.SDK_INT>=30){android.graphics.Insets i=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());v.setPadding(i.left,i.top,i.right,i.bottom);}return insets;});
  setContentView(web);web.requestApplyInsets(); WebSettings s=web.getSettings();
  s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setDatabaseEnabled(true);
  s.setAllowFileAccess(false);s.setAllowContentAccess(true);s.setAllowFileAccessFromFileURLs(false);s.setAllowUniversalAccessFromFileURLs(false);
  s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setGeolocationEnabled(true);
  s.setSupportMultipleWindows(false);s.setJavaScriptCanOpenWindowsAutomatically(false);
  web.addJavascriptInterface(new Bridge(),"TankAndroid");
  web.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req){Uri u=req.getUrl();if(local(u))return false;if(req.isForMainFrame()&&"https".equals(u.getScheme())){try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception e){msg("No browser available");}}return true;}
   @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){Uri u=req.getUrl();if(!local(u))return null;String p=u.getPath().substring("/assets/".length());if(p.contains("..")||!p.matches("[a-zA-Z0-9_./-]+"))return error(403,"Forbidden");
    try{InputStream in=getAssets().open("web/"+p);String mime=type(p);Map<String,String> headers=new HashMap<>();headers.put("X-Content-Type-Options","nosniff");headers.put("Cache-Control","no-store");if(p.endsWith(".html"))headers.put("Content-Security-Policy","default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; connect-src 'self' https: blob: data:; object-src 'none'; frame-src 'none'; base-uri 'none'");return new WebResourceResponse(mime,(mime.startsWith("image/")||mime.equals("application/wasm")||mime.equals("application/octet-stream"))?null:"UTF-8",200,"OK",headers,in);}catch(IOException e){return error(404,"Not Found");}}
  });
  web.setWebChromeClient(new WebChromeClient(){
   @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> cb,FileChooserParams params){if(chooser!=null)chooser.onReceiveValue(null);chooser=cb;try{Intent i=params.createIntent();startActivityForResult(i,PICK);return true;}catch(Exception e){chooser=null;cb.onReceiveValue(null);msg("File picker unavailable");return true;}}
   @Override public void onGeolocationPermissionsShowPrompt(String origin,GeolocationPermissions.Callback cb){if(!origin.equals("https://"+HOST)){cb.invoke(origin,false,false);return;}if(checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)==PackageManager.PERMISSION_GRANTED){cb.invoke(origin,true,false);return;}geoOrigin=origin;geoCallback=cb;requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,Manifest.permission.ACCESS_COARSE_LOCATION},GPS);}
  });
  if(getPreferences(MODE_PRIVATE).getBoolean("launchLock",false)){confirmCredential(LOCK);}else startLocal();
 }
 private void startLocal(){unlocked=true;web.loadUrl(BASE+"index.html");}
 private void confirmCredential(int request){
  try{KeyguardManager kg=(KeyguardManager)getSystemService(KEYGUARD_SERVICE); if(kg==null||!kg.isDeviceSecure())throw new IllegalStateException("Set an Android screen lock first");
    Intent i=kg.createConfirmDeviceCredentialIntent("Tank Engineer","Confirm device access");
    if(i==null)throw new IllegalStateException("Device authentication unavailable");
    startActivityForResult(i,request);
  }catch(Exception e){msg(e.getMessage());if(request==LOCK)finish();}
 }
 private File vaultPath(){return new File(getFilesDir(),"tank-project-vault-v1.bin");}
 private AtomicFile vault(){return new AtomicFile(vaultPath());}
 private SecretKey vaultKey(boolean generate)throws Exception{
  KeyStore ks=KeyStore.getInstance("AndroidKeyStore");ks.load(null);
  if(ks.containsAlias("TankEngineerVault33"))return (SecretKey)ks.getKey("TankEngineerVault33",null);
  if(!generate)throw new IOException("Vault key unavailable; use a portable backup");
  KeyGenerator g=KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES,"AndroidKeyStore");
  g.init(new KeyGenParameterSpec.Builder("TankEngineerVault33",KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT)
    .setKeySize(256).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).setRandomizedEncryptionRequired(true).build());return g.generateKey();
 }
 private synchronized String readVault()throws Exception{
  if(!unlocked)throw new IOException("Device locked");
  File f=vaultPath();if(!f.exists()&&!new File(f.getPath()+".bak").exists())return "";
  byte[] packed;try(InputStream in=vault().openRead();ByteArrayOutputStream buf=new ByteArrayOutputStream()){byte[] chunk=new byte[8192];int n;while((n=in.read(chunk))!=-1){if(buf.size()+n>VAULT_MAX+128)throw new IOException("Vault too large");buf.write(chunk,0,n);}packed=buf.toByteArray();}
  if(packed.length<33||packed[0]!=1)throw new IOException("Invalid vault format");
  Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");
  cipher.init(Cipher.DECRYPT_MODE,vaultKey(false),new GCMParameterSpec(128,Arrays.copyOfRange(packed,1,13)));
  cipher.updateAAD("TankEngineerNativeVault1".getBytes(StandardCharsets.UTF_8));
  return new String(cipher.doFinal(Arrays.copyOfRange(packed,13,packed.length)),StandardCharsets.UTF_8);
 }
 private synchronized void writeVault(String snapshot)throws Exception{
  if(!unlocked||snapshot==null)throw new IOException("Vault unavailable");
  byte[] clear=snapshot.getBytes(StandardCharsets.UTF_8);if(clear.length>VAULT_MAX)throw new IOException("Vault limit 32 MiB; export a backup and reduce attachments");
  JSONObject parsed=new JSONObject(snapshot);if(parsed.optJSONArray("tanks")==null||parsed.optJSONArray("inspections")==null)throw new IOException("Invalid snapshot");
  // Never overwrite an unreadable vault or silently generate a replacement key.
  if(vaultPath().exists()||new File(vaultPath().getPath()+".bak").exists())readVault();
  Cipher c=Cipher.getInstance("AES/GCM/NoPadding");c.init(Cipher.ENCRYPT_MODE,vaultKey(true));
  byte[] iv=c.getIV();if(iv.length!=12)throw new IOException("Unexpected IV length");
  c.updateAAD("TankEngineerNativeVault1".getBytes(StandardCharsets.UTF_8));byte[] sealed=c.doFinal(clear);
  AtomicFile file=vault();FileOutputStream out=null;try{out=file.startWrite();out.write(1);out.write(iv);out.write(sealed);file.finishWrite(out);out=null;}finally{if(out!=null)file.failWrite(out);}
  if(!snapshot.equals(readVault()))throw new IOException("Vault verification failed");

 }
 private boolean local(Uri u){return "https".equals(u.getScheme())&&HOST.equals(u.getHost())&&(u.getPort()==-1||u.getPort()==443)&&u.getPath()!=null&&u.getPath().startsWith("/assets/");}
 private String type(String p){if(p.endsWith(".html"))return "text/html";if(p.endsWith(".js"))return "application/javascript";if(p.endsWith(".wasm"))return "application/wasm";if(p.endsWith(".gz"))return "application/octet-stream";if(p.endsWith(".css"))return "text/css";if(p.endsWith(".webmanifest")||p.endsWith(".json"))return "application/json";if(p.endsWith(".png"))return "image/png";return "application/octet-stream";}
 private WebResourceResponse error(int code,String text){return new WebResourceResponse("text/plain","UTF-8",code,text,new HashMap<>(),new ByteArrayInputStream(text.getBytes()));}
 private void msg(String text){runOnUiThread(()->Toast.makeText(this,text,Toast.LENGTH_LONG).show());}
 private void exportDone(){web.evaluateJavascript("window.tankAndroidExportComplete && window.tankAndroidExportComplete()",null);}
 private boolean validRef(String id){return id!=null&&id.matches("[-A-Za-z0-9_]{1,120}");}
 private void refResult(String id,String message){msg(message);if(web!=null)web.evaluateJavascript("window.tankReferenceResult && window.tankReferenceResult("+JSONObject.quote(id)+","+JSONObject.quote(message)+")",null);}
 private final java.util.concurrent.atomic.AtomicBoolean freeBusy=new java.util.concurrent.atomic.AtomicBoolean(false);
 private volatile boolean freeClosed=false;
 private volatile long freeLast=-3000L;
 private void freeResult(String id,boolean ok,String payload){runOnUiThread(()->{if(!freeClosed&&web!=null)web.evaluateJavascript("window.tankFree51Result && window.tankFree51Result("+JSONObject.quote(id)+","+ok+","+JSONObject.quote(payload)+")",null);});}
 public class Bridge {
  @JavascriptInterface public void readFreeEngineering(String id,String source,String a,String b,String c,String d){
   if(!validRef(id))return;
   if(!unlocked||freeClosed||!freeBusy.compareAndSet(false,true)){freeResult(id,false,"Free source busy or unavailable. Try again later.");return;}
   long now=android.os.SystemClock.elapsedRealtime();
   if(now-freeLast<3000){freeBusy.set(false);freeResult(id,false,"Wait three seconds between free reads.");return;}
   freeLast=now;
   new Thread(()->{try{freeResult(id,true,FreeEngineeringRead.read(source,a,b,c,d));}catch(Exception e){freeResult(id,false,"Public source unavailable, refused or timed out. No paid request was sent.");}finally{freeBusy.set(false);}},"FreeEngineeringRead").start();
  }

  @JavascriptInterface public void chooseReference(String id){runOnUiThread(()->{if(!unlocked||!validRef(id)||refPending!=null){msg("Reference picker unavailable");return;}try{refPending=id;Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.addCategory(Intent.CATEGORY_OPENABLE);i.setType("application/pdf");i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);startActivityForResult(i,REF);}catch(Exception e){refPending=null;refResult(id,"Unable to open authorised PDF picker");}});}
  @JavascriptInterface public void openReference(String id){runOnUiThread(()->{if(!unlocked||!validRef(id))return;try{String raw=getPreferences(MODE_PRIVATE).getString("REF_"+id,null);if(raw==null)throw new IOException();Uri u=Uri.parse(raw);if(!"content".equals(u.getScheme()))throw new IOException();Intent i=new Intent(Intent.ACTION_VIEW);i.setDataAndType(u,"application/pdf");i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);i.setClipData(ClipData.newRawUri("Authorised PDF",u));startActivity(i);}catch(Exception e){refResult(id,"No accessible original or PDF viewer. Relink the authorised original.");}});}
  @JavascriptInterface public void forgetReference(String id){runOnUiThread(()->{if(!unlocked||!validRef(id))return;String raw=getPreferences(MODE_PRIVATE).getString("REF_"+id,null);getPreferences(MODE_PRIVATE).edit().remove("REF_"+id).apply();if(raw!=null&&!getPreferences(MODE_PRIVATE).getAll().entrySet().stream().anyMatch(e->e.getKey().startsWith("REF_")&&raw.equals(e.getValue()))){try{getContentResolver().releasePersistableUriPermission(Uri.parse(raw),Intent.FLAG_GRANT_READ_URI_PERMISSION);}catch(Exception ignored){}}refResult(id,"Original link removed; file was not deleted.");});}
  @JavascriptInterface public void openReferenceURL(String raw){runOnUiThread(()->{try{if(!unlocked||raw==null||raw.length()>4096)throw new IOException();Uri u=Uri.parse(raw);if(!"https".equals(u.getScheme())||u.getHost()==null||u.getUserInfo()!=null)throw new IOException();startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception e){msg("Unable to open authorised HTTPS reference");}});}

  @JavascriptInterface public String vaultLoad(){try{return "OK:"+readVault();}catch(Exception e){return "ERROR:Unable to decrypt device vault. Do not reset; recover using an encrypted portable backup.";}}
  @JavascriptInterface public String vaultSave(String snapshot){try{writeVault(snapshot);return "OK";}catch(Exception e){return "ERROR:"+e.getMessage();}}
  @JavascriptInterface public String vaultStatus(){return "Android Keystore encrypted vault · screen lock at launch "+(getPreferences(MODE_PRIVATE).getBoolean("launchLock",false)?"enabled":"disabled");}
  @JavascriptInterface public void configureLaunchLock(){runOnUiThread(()->confirmCredential(getPreferences(MODE_PRIVATE).getBoolean("launchLock",false)?LOCK_DISABLE:LOCK_ENABLE));}
  @JavascriptInterface public void voiceNote(){runOnUiThread(()->new android.app.AlertDialog.Builder(MainActivity.this).setTitle("Voice note").setMessage("Android's speech provider may send audio online. Continue only if approved for this site.").setNegativeButton("Cancel",null).setPositiveButton("Continue",(dialog,which)->{try{Intent i=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);i.putExtra(RecognizerIntent.EXTRA_LANGUAGE,"en-ZA");startActivityForResult(i,VOICE);}catch(Exception e){msg("No speech provider available");}}).show());}

  @JavascriptInterface public void saveFile(String name,String mime,String b64){
   runOnUiThread(()->{try{if(pending!=null)throw new IllegalStateException("Complete the previous export first.");if(b64==null||b64.length()>57*1024*1024)throw new IOException("File too large");String safe=name.replaceAll("[^A-Za-z0-9._-]","_");if(safe.isEmpty())safe="tank_export";String t=mime==null?"application/octet-stream":mime.split(";")[0];if(!t.matches("[A-Za-z0-9.+-]+/[A-Za-z0-9.+-]+"))t="application/octet-stream";
    pending=Base64.decode(b64,Base64.DEFAULT);if(pending.length>40*1024*1024)throw new IOException("File too large");Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT);i.addCategory(Intent.CATEGORY_OPENABLE);i.setType(t);i.putExtra(Intent.EXTRA_TITLE,safe);startActivityForResult(i,SAVE);}catch(Exception e){pending=null;msg("Export not started: "+e.getMessage());exportDone();}});
  }
  @JavascriptInterface public void printHtml(String html){runOnUiThread(()->{if(printing||html==null||html.length()>20*1024*1024){msg("Print request unavailable or too large");return;}printing=true;printView=new WebView(MainActivity.this);printView.getSettings().setJavaScriptEnabled(false);printView.getSettings().setBlockNetworkLoads(true);printView.getSettings().setAllowFileAccess(false);printView.setWebViewClient(new WebViewClient(){@Override public void onPageFinished(WebView v,String url){if(!printing)return;printing=false;try{PrintManager pm=(PrintManager)getSystemService(PRINT_SERVICE);pm.print("Tank Engineer report",v.createPrintDocumentAdapter("Tank Engineer report"),null);}catch(Exception e){msg("Print failed");}}});printView.loadDataWithBaseURL(null,html,"text/html","UTF-8",null);});}
 }
 @Override protected void onActivityResult(int req,int result,Intent data){super.onActivityResult(req,result,data);
 if(req==REF){String id=refPending;refPending=null;if(id==null)return;if(result!=RESULT_OK||data==null||data.getData()==null){refResult(id,"Original not linked");return;}try{Uri u=data.getData();if(!"content".equals(u.getScheme()))throw new IOException();getContentResolver().takePersistableUriPermission(u,Intent.FLAG_GRANT_READ_URI_PERMISSION);getPreferences(MODE_PRIVATE).edit().putString("REF_"+id,u.toString()).commit();refResult(id,"Original linked on this device; no file copied or uploaded.");}catch(Exception e){refResult(id,"Provider did not grant persistent access; use an authorised local PDF provider.");}return;}
 if(req==LOCK){if(result==RESULT_OK)startLocal();else finish();return;}
 if(req==LOCK_ENABLE||req==LOCK_DISABLE){if(result==RESULT_OK){getPreferences(MODE_PRIVATE).edit().putBoolean("launchLock",req==LOCK_ENABLE).apply();msg(req==LOCK_ENABLE?"Launch credential enabled":"Launch credential disabled");}return;}
 if(req==VOICE){if(result==RESULT_OK&&data!=null){java.util.ArrayList<String> r=data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);if(r!=null&&!r.isEmpty())web.evaluateJavascript("window.tankVoiceResult && window.tankVoiceResult("+JSONObject.quote(r.get(0))+")",null);}return;}

 if(req==PICK&&chooser!=null){ValueCallback<Uri[]> cb=chooser;chooser=null;cb.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result,data));}
 if(req==SAVE){byte[] b=pending;pending=null;if(result==RESULT_OK&&data!=null&&data.getData()!=null&&b!=null){Uri uri=data.getData();new Thread(()->{try(OutputStream out=getContentResolver().openOutputStream(uri,"w")){if(out==null)throw new IOException("Cannot open destination");out.write(b);msg("Export saved");}catch(Exception e){msg("Export failed: "+e.getMessage());}finally{runOnUiThread(()->exportDone());}}).start();}else{msg("Export cancelled");exportDone();}}
 }
 @Override public void onRequestPermissionsResult(int req,String[] p,int[] result){super.onRequestPermissionsResult(req,p,result);if(req==GPS&&geoCallback!=null){geoCallback.invoke(geoOrigin,checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)==PackageManager.PERMISSION_GRANTED,false);geoCallback=null;geoOrigin=null;}}
 @Override public void onBackPressed(){if(web.canGoBack())web.goBack();else super.onBackPressed();}
 @Override protected void onDestroy(){freeClosed=true;if(chooser!=null)chooser.onReceiveValue(null);if(geoCallback!=null)geoCallback.invoke(geoOrigin,false,false);if(web!=null){web.removeJavascriptInterface("TankAndroid");web.destroy();}if(printView!=null)printView.destroy();super.onDestroy();}
}
