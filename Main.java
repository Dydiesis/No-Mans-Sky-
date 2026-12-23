package it.poss.shipyard;
import android.app.*;
import android.content.*;
import android.os.*;
import android.webkit.*;
import android.net.Uri;
import android.view.*;
import android.widget.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

public class Main extends Activity {
    private static final String ORIGIN="https://appassets.androidplatform.net/";
    private WebView web;
    private String pending;
    @Override public void onCreate(Bundle b) {
        super.onCreate(b);
        web=new WebView(this);
        web.setBackgroundColor(0xff08121d);
        FrameLayout root=new FrameLayout(this);
        root.setBackgroundColor(0xff08121d);
        root.addView(web);
        if(Build.VERSION.SDK_INT>=30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((view,insets)->{
                android.graphics.Insets a=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                view.setPadding(a.left,a.top,a.right,a.bottom);
                return insets;
            });
        }
        setContentView(root);
        WebSettings settings=web.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        settings.setBlockNetworkLoads(true);
        web.setWebViewClient(new WebViewClient(){
            public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest req){return true;}
            public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest req){
                String url=req.getUrl().toString();
                if(url.startsWith(ORIGIN)){
                    String name=url.substring(ORIGIN.length());
                    if(name.matches("(index[.]html|style[.]css|(app|parts|demo|credits)[.]js|p/[A-Za-z0-9_]+[.]png)")){
                        String mime=name.endsWith(".js")?"application/javascript":name.endsWith(".css")?"text/css":name.endsWith(".png")?"image/png":"text/html";
                        try{return new WebResourceResponse(mime,mime.startsWith("image")?null:"UTF-8",getAssets().open(name));}catch(IOException ignored){}
                    }
                }
                return new WebResourceResponse("text/plain","UTF-8",null);
            }
        });
        web.addJavascriptInterface(new Bridge(),"Yard");
        web.loadUrl(ORIGIN+"index.html");
    }
    void note(String s){runOnUiThread(()->Toast.makeText(this,s,Toast.LENGTH_SHORT).show());}
    final class Bridge {
        @JavascriptInterface public void save(String s){
            if(s==null||s.length()>500000)return;
            runOnUiThread(()->{pending=s;pick(true);});
        }
        @JavascriptInterface public void open(){runOnUiThread(()->pick(false));}
    }
    void pick(boolean out){
        Intent i=new Intent(out?Intent.ACTION_CREATE_DOCUMENT:Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType(out?"application/json":"*/*");
        if(out)i.putExtra(Intent.EXTRA_TITLE,"PossShipyard.json");
        try{startActivityForResult(i,out?41:42);}catch(ActivityNotFoundException e){note("Gestore file non disponibile");}
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(result!=RESULT_OK||data==null||data.getData()==null)return;
        Uri uri=data.getData();
        if(!"content".equals(uri.getScheme()))return;
        String s=pending;
        new Thread(()->{
            try{
                if(request==41&&s!=null){
                    try(OutputStream o=getContentResolver().openOutputStream(uri,"wt")){o.write(s.getBytes(StandardCharsets.UTF_8));}
                    note("Progetto esportato");
                }else if(request==42){
                    ByteArrayOutputStream buf=new ByteArrayOutputStream();
                    try(InputStream in=getContentResolver().openInputStream(uri)){
                        byte[] bytes=new byte[4096];int n;
                        while((n=in.read(bytes))>0){if(buf.size()+n>500000)throw new IOException();buf.write(bytes,0,n);}
                    }
                    String js="receive("+JSONObject.quote(buf.toString("UTF-8"))+")";
                    runOnUiThread(()->web.evaluateJavascript(js,null));
                }
            }catch(Exception e){note("Operazione non riuscita. Controlla il file JSON.");}
        }).start();
    }
    @Override public void onBackPressed(){web.evaluateJavascript("back()",null);}
}
