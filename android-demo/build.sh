#!/usr/bin/env bash
set -euo pipefail
sdk="${ANDROID_HOME:?}"
if [[ ! -x "$sdk/build-tools/35.0.0/aapt2" || ! -f "$sdk/platforms/android-35/android.jar" ]]; then
  "$sdk/cmdline-tools/latest/bin/sdkmanager" "platforms;android-35" "build-tools;35.0.0"
fi
export PATH="$sdk/build-tools/35.0.0:$PATH"
jar="$sdk/platforms/android-35/android.jar"
mkdir -p out
cd out
mkdir -p assets res/drawable classes
cp ../styles.css assets/
sed -e 's/学信网/学籍档案演示/g;s/学信档案/档案演示/g;s/已实人认证/模拟档案/g;s/1120211603/DEMO001/g;s/李雪涛/示例用户/g' ../index.html > assets/index.html
sed 's/李雪涛/示例用户/g;s/1120211603/DEMO001/g;s/2006-01-27/2000-01-01/g' ../app.js > assets/app.js
! grep -En '已实人认证|李雪涛|1120211603' assets/* || exit 1
node --check assets/app.js
cat > AndroidManifest.xml <<EOF
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="io.github.alanxtl.archivedemo" android:versionCode="$GITHUB_RUN_NUMBER" android:versionName="1.0.$GITHUB_RUN_NUMBER">
 <uses-sdk android:minSdkVersion="26" android:targetSdkVersion="34"/>
 <application android:label="学籍档案（演示版）" android:icon="@drawable/icon" android:allowBackup="false" android:usesCleartextTraffic="false" android:theme="@android:style/Theme.Material.Light.NoActionBar">
  <activity android:name=".MainActivity" android:exported="true" android:configChanges="orientation|screenSize|keyboardHidden" android:windowSoftInputMode="adjustResize">
   <intent-filter><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent-filter>
  </activity>
 </application>
</manifest>
EOF
cat > res/drawable/icon.xml <<'EOF'
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="96dp" android:height="96dp" android:viewportWidth="96" android:viewportHeight="96">
 <path android:fillColor="#153554" android:pathData="M19,2 H77 Q94,2 94,19 V77 Q94,94 77,94 H19 Q2,94 2,77 V19 Q2,2 19,2Z"/>
 <path android:fillColor="#47E1CC" android:pathData="M15,29 L48,14 L81,29 L48,44Z M26,39 L48,49 L70,39 V49 Q48,65 26,49Z"/>
 <path android:fillColor="#FFFFFF" android:fillType="evenOdd" android:pathData="M18,63 H26 Q32,63 32,71 Q32,79 26,79 H18Z M22,66 V76 H25 Q28,76 28,71 Q28,66 25,66Z M35,63 H46 V66 H39 V69 H45 V72 H39 V76 H46 V79 H35Z M49,79 V63 H53 L57,70 L61,63 H65 V79 H61 V70 L57,76 L53,70 V79Z M68,69 Q68,62 75,62 Q82,62 82,69 V73 Q82,80 75,80 Q68,80 68,73Z M72,69 V73 Q72,77 75,77 Q78,77 78,73 V69 Q78,65 75,65 Q72,65 72,69Z"/>
</vector>
EOF
cat > MainActivity.java <<'EOF'
package io.github.alanxtl.archivedemo;
import android.app.Activity;
import android.os.Bundle;
import android.view.*;
import android.widget.*;
import android.webkit.*;
import android.net.Uri;
import android.content.Intent;
public class MainActivity extends Activity {
    WebView page;
    ValueCallback<Uri[]> photo;
    int dp(int n){ return Math.round(n * getResources().getDisplayMetrics().density); }
    TextView label(String text,int size){
        TextView v=new TextView(this);
        v.setText(text); v.setTextSize(size); v.setGravity(Gravity.CENTER);
        v.setTextColor(0xff153554); v.setPadding(0,dp(6),0,dp(6)); return v;
    }
    public void onCreate(Bundle saved){
        super.onCreate(saved);
        FrameLayout root=new FrameLayout(this);
        setContentView(root);
        LinearLayout content=new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        root.addView(content);
        TextView warning=label("非官方演示 · 模拟数据 · 不具证明效力",14);
        warning.setBackgroundColor(0xffffe4ad);
        content.addView(warning,-1,-2);
        page=new WebView(this);
        content.addView(page,new LinearLayout.LayoutParams(-1,0,1));
        WebSettings settings=page.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        page.setWebViewClient(new WebViewClient(){
            public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
                return !"file:///android_asset/index.html".equals(r.getUrl().buildUpon().fragment(null).build().toString());
            }
        });
        page.setWebChromeClient(new WebChromeClient(){
            public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams p){
                if(photo!=null) photo.onReceiveValue(null);
                photo=cb;
                try {startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE),7);}
                catch(Exception e){photo=null;cb.onReceiveValue(null);}
                return true;
            }
        });
        page.loadUrl("file:///android_asset/index.html");
        LinearLayout splash=new LinearLayout(this);
        splash.setOrientation(LinearLayout.VERTICAL);
        splash.setGravity(Gravity.CENTER);
        splash.setBackgroundColor(0xffffffff);
        ImageView icon=new ImageView(this);
        icon.setImageDrawable(getApplicationInfo().loadIcon(getPackageManager()));
        splash.addView(icon,dp(88),dp(88));
        splash.addView(label("学籍档案",25));
        splash.addView(label("非官方演示版 · 仅供界面体验",15));
        root.addView(splash,-1,-1);
        splash.postDelayed(()->root.removeView(splash),1200);
    }
    protected void onActivityResult(int code,int result,Intent data){
        super.onActivityResult(code,result,data);
        if(code==7 && photo!=null){
            Uri uri=data==null?null:data.getData();
            photo.onReceiveValue(result==RESULT_OK && uri!=null && "content".equals(uri.getScheme())?new Uri[]{uri}:null);
            photo=null;
        }
    }
    public void onBackPressed(){if(page.canGoBack()) page.goBack(); else super.onBackPressed();}
    protected void onDestroy(){page.destroy();super.onDestroy();}
}
EOF
aapt2 compile --dir res -o res.zip
aapt2 link -I "$jar" --manifest AndroidManifest.xml -A assets -o base.apk res.zip
javac -encoding UTF-8 -source 8 -target 8 -classpath "$jar" -d classes MainActivity.java
d8 --min-api 26 --lib "$jar" --output . classes/io/github/alanxtl/archivedemo/*.class
zip -q base.apk classes.dex
zipalign -f 4 base.apk aligned.apk
export KEY_PASS="$(openssl rand -hex 24)"
keytool -genkeypair -keystore demo.p12 -alias demo -keyalg RSA -keysize 2048 -validity 3650 -dname "CN=Offline Demo" -storepass:env KEY_PASS
apksigner sign --ks demo.p12 --ks-pass env:KEY_PASS --out ArchiveDemo.apk aligned.apk
rm demo.p12
apksigner verify --verbose ArchiveDemo.apk
aapt dump badging ArchiveDemo.apk > badging.txt
grep 'launchable-activity' badging.txt
if grep -q 'uses-permission:' badging.txt; then exit 1; fi
unzip -tq ArchiveDemo.apk
sha256sum ArchiveDemo.apk > SHA256SUMS
touch verified.txt
