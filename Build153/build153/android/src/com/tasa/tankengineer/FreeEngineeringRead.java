package com.tasa.tankengineer;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.time.temporal.ChronoUnit;
import javax.net.ssl.HttpsURLConnection;
import java.util.Locale;

/** Network boundary: builds all requests from validated typed inputs, not a supplied URL. */
final class FreeEngineeringRead {
 static final int MAX=512*1024;
 static String url(String source,String a,String b,String c,String d,LocalDate today) {
  if(source==null||a==null||b==null||c==null||d==null)throw new IllegalArgumentException();
  if("crossref".equals(source)){
   if(!b.isEmpty()||!c.isEmpty()||!d.isEmpty())throw new IllegalArgumentException();
   String q;
   switch(a){
    case "corrosion":q="aboveground storage tank corrosion thickness inspection";break;
    case "settlement":q="aboveground storage tank shell settlement foundation survey";break;
    case "fabrication":q="welded steel storage tank fabrication weld inspection";break;
    case "integrity":q="aboveground storage tank inspection asset integrity risk corrosion";break;
    case "design":q="aboveground cylindrical steel storage tank engineering structural design";break;
    default:throw new IllegalArgumentException();
   }
   return "https://api.crossref.org/works?query.bibliographic="+q.replace(" ","%20")+"&rows=5&select=DOI,title,published,publisher,type";
  }
  if("pubchem".equals(source)){
   if(!a.matches("[1-9][0-9]{0,8}")||!b.isEmpty()||!c.isEmpty()||!d.isEmpty())throw new IllegalArgumentException();
   return "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/"+a+"/property/MolecularFormula,MolecularWeight/JSON";
  }
  if("nasa".equals(source)){
   if(!a.matches("-?[0-9]{1,2}\\.[0-9]{3}")||!b.matches("-?[0-9]{1,3}\\.[0-9]{3}")||Math.abs(Double.parseDouble(a))>90||Math.abs(Double.parseDouble(b))>180||!c.matches("[0-9]{4}-[0-9]{2}-[0-9]{2}")||!d.matches("[0-9]{4}-[0-9]{2}-[0-9]{2}"))throw new IllegalArgumentException();
   LocalDate start=LocalDate.parse(c),end=LocalDate.parse(d);
   long days=ChronoUnit.DAYS.between(start,end)+1;
   if(days<1||days>31||start.isBefore(LocalDate.of(1981,1,1))||!end.isBefore(today))throw new IllegalArgumentException();
   return "https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M,WS10M&community=RE&longitude="+b+"&latitude="+a+"&start="+c.replace("-","")+"&end="+d.replace("-","")+"&format=JSON";
  }
  throw new IllegalArgumentException();
 }
 static String read(String source,String a,String b,String c,String d)throws IOException{
  String raw=url(source,a,b,c,d,LocalDate.now(ZoneOffset.UTC));
  HttpsURLConnection connection=(HttpsURLConnection)new URL(raw).openConnection();
  try{
   connection.setInstanceFollowRedirects(false);connection.setRequestMethod("GET");connection.setDoOutput(false);connection.setUseCaches(false);
   connection.setConnectTimeout(12000);connection.setReadTimeout(12000);
   connection.setRequestProperty("Accept","application/json");connection.setRequestProperty("Accept-Encoding","identity");
   long deadline=System.nanoTime()+25000000000L;
   int status=connection.getResponseCode();
   if(status!=200)throw new IOException("HTTP "+status);
   String type=connection.getContentType();
   if(type==null||!type.toLowerCase(Locale.ROOT).contains("json")||connection.getContentLengthLong()>MAX)throw new IOException("Invalid public response");
   try(InputStream in=connection.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
    byte[] buffer=new byte[8192];int n;
    while((n=in.read(buffer))!=-1){if(out.size()+n>MAX||System.nanoTime()>deadline)throw new IOException("Public response limit exceeded");out.write(buffer,0,n);}
    return new String(out.toByteArray(),StandardCharsets.UTF_8);
   }
  }finally{connection.disconnect();}
 }
}
