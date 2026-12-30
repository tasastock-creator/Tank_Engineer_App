package com.tasa.tankengineer;
import java.time.LocalDate;
public class FreeEngineeringReadTest {
 static final LocalDate TODAY=LocalDate.of(2026,12,22);
 static void check(boolean b){if(!b)throw new AssertionError();}
 static String u(String s,String a,String b,String c,String d){return FreeEngineeringRead.url(s,a,b,c,d,TODAY);}
 static void bad(String s,String a,String b,String c,String d){try{u(s,a,b,c,d);throw new AssertionError("Invalid input accepted");}catch(RuntimeException expected){}}
 public static void main(String[] args){
  for(String t:new String[]{"corrosion","settlement","fabrication","integrity","design"})check(u("crossref",t,"","","").startsWith("https://api.crossref.org/works?query.bibliographic="));
  check(u("pubchem","962","","","").equals("https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/962/property/MolecularFormula,MolecularWeight/JSON"));
  check(u("nasa","-29.859","31.022","2025-11-01","2025-11-02").endsWith("longitude=31.022&latitude=-29.859&start=20251101&end=20251102&format=JSON"));
  bad("openai","design","","","");bad("crossref","https://evil.test","","","");bad("crossref","corrosion","private","","");bad("pubchem","962?key=x","","","");bad("pubchem","-1","","","");bad("pubchem","0","","","");bad("nasa","91.000","31.022","2025-11-01","2025-11-02");bad("nasa","-29.859","180.001","2025-11-01","2025-11-02");bad("nasa","-29.859","31.022","2025-11-31","2025-12-02");bad("nasa","-29.859","31.022","2026-12-21","2026-12-22");bad("nasa","-29.859","31.022","2025-11-01","2025-12-02");bad("nasa","-29.859","31.022&key=x","2025-11-01","2025-11-02");
  System.out.println("19 Java native allowlist/URL validation cases PASS");
 }
}
