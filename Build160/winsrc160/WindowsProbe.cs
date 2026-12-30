// Compile next to the generated WindowsSetup.cs with /main:Probe. No Setup or Shell registration.
using System;
using System.IO;
using System.Net;
partial class Tank {
    public static int ProbeServer() {
        string temp=Path.Combine(Path.GetTempPath(),"TEP-check-"+Guid.NewGuid().ToString("N"));
        try {
            AppDir=Path.Combine(temp,"App");
            Web=Path.Combine(AppDir,"web");
            Extract(Path.GetFullPath(ApkName),Web);
            MakeIcon(temp);
            Shortcut(temp,temp);
            if(!File.Exists(Path.Combine(temp,ShortName))) throw new IOException("Shortcut missing");
            Offline();
            if(!Ready()) throw new IOException("Incorrect health response.");
            using(WebClient req=new WebClient()){
                req.Proxy=null;
                string title=System.Text.Encoding.UTF8.GetString(req.DownloadData(Url));
                if(!title.Contains("Build 160")) throw new IOException("Wrong version.");
                try { req.DownloadData(Base+"/js/");throw new IOException("Open directory"); }
                catch(WebException e) {
                    using(HttpWebResponse response=(HttpWebResponse)e.Response) {
                        if(response.StatusCode!=HttpStatusCode.NotFound) throw;
                    }
                }
            }
            Console.WriteLine("Windows fallback server, validated extraction, icon, isolated shortcut and origin checks passed.");
            return 0;
        } finally {
            if(listener!=null) listener.Stop();
            if(Directory.Exists(temp)) Directory.Delete(temp,true);
        }
    }
}
class Probe {
    public static int Main() {return Tank.ProbeServer();}
}
