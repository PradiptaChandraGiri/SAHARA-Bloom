import com.android.apksig.*;
import java.io.*;
import java.security.*;
import java.security.cert.X509Certificate;
import java.util.*;
public class Sign {
 public static void main(String[] args)throws Exception{
  char[] password=System.getenv("BLOOM_SIGNING_PASSWORD").toCharArray();
  KeyStore ks=KeyStore.getInstance("PKCS12");
  try(InputStream in=new FileInputStream("local.p12")){ks.load(in,password);}
  var config=new ApkSigner.SignerConfig.Builder("bloom",(PrivateKey)ks.getKey("bloom",password),List.of((X509Certificate)ks.getCertificate("bloom"))).build();
  File apk=new File("Bloom.apk");
  new ApkSigner.Builder(List.of(config)).setInputApk(new File("unsigned.apk")).setOutputApk(apk).setMinSdkVersion(26).setV1SigningEnabled(false).setV2SigningEnabled(true).build().sign();
  var result=new ApkVerifier.Builder(apk).setMinCheckedPlatformVersion(26).build().verify();
  if(!result.isVerified())throw new Exception(result.getErrors().toString());
  System.out.println("Verified Android signature v2 "+result.isVerifiedUsingV2Scheme());
 }
}
