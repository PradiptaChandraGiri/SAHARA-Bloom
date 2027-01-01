package app.bloom.student.companion;
import android.app.Activity;
import android.os.Bundle;
import android.speech.RecognizerIntent;
import android.content.Intent;
import android.net.Uri;
import android.widget.*;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.view.View;
import java.util.*;

public class MainActivity extends Activity {
  LinearLayout column;
  TextView status;
  int dp(int x){return (int)(getResources().getDisplayMetrics().density*x);}
  TextView label(String text,int size){
    TextView v=new TextView(this);
    v.setText(text); v.setTextSize(size); v.setTextColor(Color.parseColor("#153f37"));
    v.setPadding(0,dp(10),0,dp(12));column.addView(v);return v;
  }
  void button(String text,View.OnClickListener click){
    Button v=new Button(this);v.setText(text);v.setAllCaps(false);v.setTextSize(17);
    v.setTextColor(Color.WHITE);
    GradientDrawable shape=new GradientDrawable();shape.setColor(Color.parseColor("#115948"));shape.setCornerRadius(dp(16));
    v.setBackground(shape);v.setOnClickListener(click);
    LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-1,dp(56));lp.bottomMargin=dp(10);column.addView(v,lp);
  }
  void launch(String route){
    try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://sahara-bloom.amplify.app/#"+route)));}
    catch(android.content.ActivityNotFoundException ex){status.setText("Install a web browser to open Bloom.");}
  }
  public void onCreate(Bundle state){
    super.onCreate(state);
    ScrollView scroll=new ScrollView(this);scroll.setBackgroundColor(Color.parseColor("#F6F6ED"));
    column=new LinearLayout(this);column.setOrientation(LinearLayout.VERTICAL);column.setPadding(dp(24),dp(52),dp(24),dp(48));
    scroll.addView(column);setContentView(scroll);
    label("SAHARA   /   BLOOM",14);label("Where do you want to start?",31);
    label("Say focus, lectures, deadlines, grades, opportunities or journal. Your phone’s speech service may process audio online.",16);
    button("Speak a shortcut",v->{
      Intent i=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
      i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
      i.putExtra(RecognizerIntent.EXTRA_LANGUAGE,"en-US");
      i.putExtra("android.speech.extra.PREFER_OFFLINE",true);
      try{startActivityForResult(i,1);}catch(android.content.ActivityNotFoundException ex){status.setText("Speech unavailable. Choose a shortcut below.");}
    });
    status=label("Opens Bloom in your browser. Your spoken words are not sent to Bloom by this app.",14);
    button("Today & assistant",v->launch("today"));
    button("Watch a lecture",v->launch("lectures"));
    button("Start focus time",v->launch("focus"));
    button("Find opportunities",v->launch("discover"));
    button("My journal",v->launch("journal"));
  }
  protected void onActivityResult(int code,int result,Intent data){
    super.onActivityResult(code,result,data);
    if(code!=1||result!=RESULT_OK||data==null)return;
    ArrayList<String> words=data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
    if(words==null||words.isEmpty())return;
    String s=words.get(0).toLowerCase(Locale.ROOT);
    if(s.matches(".*(focus|timer).*"))launch("focus");
    else if(s.matches(".*(lecture|video|youtube).*"))launch("lectures");
    else if(s.matches(".*(grade|attendance).*"))launch("grades");
    else if(s.matches(".*(journal|sleep).*"))launch("journal");
    else if(s.matches(".*(opportunit|github|hackathon|internship).*"))launch("discover");
    else if(s.matches(".*(today|deadline|class|assistant).*"))launch("today");
    else status.setText("Try saying focus, lectures or opportunities.");
  }
}
