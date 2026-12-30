// Windows 10/11. Build 160. Compatible with the built-in .NET Framework compiler.
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;
using System.Threading;
using System.Windows.Forms;
using System.Collections.Generic;
using System.ComponentModel;

[assembly: System.Reflection.AssemblyTitle("Tank Engineer Pro")]
[assembly: System.Reflection.AssemblyVersion("160.73.0.0")]
partial class Tank {
    const string Title = "Tank Engineer Pro", Version = "Build 160 / Revision 073";
    const string Host = "127.0.0.1:8751", Base = "http://" + Host;
    const string Url = Base + "/index.html?rev=073";
    const string Marker = "Tank Engineer Pro Build 160 Revision 073 Desktop";
    const string ApkName = "Tank_Engineer_Pro_REV_073_ANDROID.apk";
    const string Hash = "@SHA@";
    const string ProgramName = "Tank Engineer Pro.exe";
    static string Here = AppDomain.CurrentDomain.BaseDirectory;
    static string Home = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), Title);
    static string AppDir = Path.Combine(Here,"App");
    static string Web = Path.Combine(AppDir,"web");
    static Process child;
    static TcpListener listener;
    static string mode;
    static string ShortName = Title + ".lnk";
    static string join(string d,string f) { return Path.Combine(d,f); }
    static DialogResult Ask(string text, MessageBoxButtons buttons) {
        return MessageBox.Show(text,Title+"  |  "+Version,buttons,MessageBoxIcon.Information);
    }
    static string Digest(Stream f) {
        using(SHA256 sha = SHA256.Create()) { return BitConverter.ToString(sha.ComputeHash(f)).Replace("-","").ToLowerInvariant(); }
    }
    static void Extract(string apk,string root) {
        const string prefix = "assets/web/";
        Directory.CreateDirectory(root);
        string safeRoot=Path.GetFullPath(root)+Path.DirectorySeparatorChar;
        using(FileStream f=File.OpenRead(apk)) {
            if(Digest(f)!=Hash) throw new InvalidDataException("APK checksum failed. Extract a fresh copy of the complete ZIP.");
            f.Position=0;
            using(ZipArchive z=new ZipArchive(f,ZipArchiveMode.Read)) {
                foreach(ZipArchiveEntry e in z.Entries) {
                    if(!e.FullName.StartsWith(prefix,StringComparison.Ordinal) || e.Name.Length==0) continue;
                    string rel=e.FullName.Substring(prefix.Length);
                    if(rel.Contains("\\") || rel.Contains(":") || rel.Contains("..") || Path.IsPathRooted(rel))
                        throw new InvalidDataException("Unexpected packaged path.");
                    string dest=Path.GetFullPath(join(root,rel));
                    if(!dest.StartsWith(safeRoot,StringComparison.OrdinalIgnoreCase)) throw new InvalidDataException(rel);
                    Directory.CreateDirectory(Path.GetDirectoryName(dest));
                    using(Stream src=e.Open()) using(FileStream dst=new FileStream(dest,FileMode.CreateNew)) src.CopyTo(dst);
                }
            }
        }
        CheckFiles(root);
    }
    static void CheckFiles(string dir) {
        if(!File.ReadAllText(join(dir,"index.html")).Contains("Build 160 \u00b7 Revision 073") ||
            !File.Exists(join(dir,"rev002.css")) || !File.Exists(join(dir,"js/assembly114.js")))
            throw new InvalidDataException("Revision 073 is incomplete. Run INSTALL_WINDOWS.cmd again.");
    }
    // An optional private runtime. The signed release hashes are published at https://nodejs.org/en/blog/release/v22.24.0/
    static string Arch() {
        if (!Environment.Is64BitOperatingSystem) return "x86";
        return String.Equals(Environment.GetEnvironmentVariable("PROCESSOR_ARCHITECTURE"),"ARM64",StringComparison.OrdinalIgnoreCase) ? "arm64":"x64";
    }
    static string NodeHash() {
        if(Arch()=="arm64") return "9f698fb1ce34f5441dda74f36bc1cc3a8ccc0b602117db17fc6c96544d6ed0ac";
        if(Arch()=="x86") return "028b5b7034737b404997f65a9f594100d8cd39e0f138e0aaa56f2c991d16909d";
        return "f691be7921d1e32d13307f3ed4ef16958d2ea36b69586c5a51043cbd220ca825";
    }
    static bool VerifiedNode(string exe) {
        if(!File.Exists(exe)) return false;
        using(Stream src=File.OpenRead(exe)) return Digest(src)==NodeHash();
    }
    static void DownloadNode(string dest) {
        ServicePointManager.SecurityProtocol=SecurityProtocolType.Tls12;
        using(WebClient wc=new WebClient()) {
            wc.DownloadFile("https://nodejs.org/dist/v22.24.0/win-"+Arch()+"/node.exe", dest+".part");
        }
        if(!VerifiedNode(dest+".part")) throw new InvalidDataException("Node.js checksum failed.");
        File.Move(dest+".part",dest);
    }
    static Process Hidden(string exe,string args,string cwd) {
        ProcessStartInfo info=new ProcessStartInfo(Path.GetFullPath(exe),args);
        info.WorkingDirectory=cwd;
        info.UseShellExecute=false;
        info.CreateNoWindow=true;
        info.WindowStyle=ProcessWindowStyle.Hidden;
        info.EnvironmentVariables.Remove("NODE_OPTIONS");
        info.EnvironmentVariables.Remove("NODE_PATH");
        return Process.Start(info);
    }
    static bool Suitable(string exe,bool python) {
        if(!File.Exists(exe)) return false;
        try {
            exe=Path.GetFullPath(exe);
            string test=python ? "-I -c \"import sys,http.server,json,pathlib; sys.exit(sys.version_info<(3,9))\"":
                "-e \"process.exit(parseInt(process.versions.node)<20?1:0)\"";
            using(Process p=Hidden(exe,test,Path.GetDirectoryName(exe))) {
                if(!p.WaitForExit(6000)) { p.Kill(); return false; }
                return p.ExitCode==0;
            }
        } catch {return false;}
    }
    static string Runtime(string dir) {
        string local=join(dir,"node.exe");
        if(VerifiedNode(local) && Suitable(local,false)) return local;
        string pf=Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
        string user=join(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Programs");
        foreach(string p in new string[] {join(pf,"nodejs/node.exe"),join(user,"nodejs/node.exe")})
            if(Suitable(p,false)) return p;
        foreach(string path in new string[] {join(user,"Python"),pf}) {
            if(!Directory.Exists(path)) continue;
            foreach(string root in Directory.GetDirectories(path,"Python3*")) {
                string exe=join(root,"python.exe");
                if(Suitable(exe,true)) return exe;
            }
        }
        foreach(string root in Directory.GetDirectories(pf,"FreeCAD*")) {
            string exe=join(root,"bin/python.exe");
            if(Suitable(exe,true)) return exe;
        }
        return null;
    }
    static void Shortcut(string folder,string dest) {
        Directory.CreateDirectory(folder);
        dynamic shell=Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
        dynamic link=shell.CreateShortcut(join(folder,ShortName));
        link.TargetPath=join(dest,ProgramName);
        link.WorkingDirectory=dest;
        link.Arguments="";
        link.Description=Title+" - "+Version;
        link.IconLocation=join(dest,"Tank.ico")+",0";
        link.Save();
    }
    static void MakeIcon(string dir) {
        byte[] png=File.ReadAllBytes(join(dir,"App/web/icon-192.png"));
        using(BinaryWriter b=new BinaryWriter(File.Create(join(dir,"Tank.ico")))) {
            b.Write(new byte[] {0,0,1,0,1,0,192,192,0,0,1,0,32,0});
            b.Write(png.Length); b.Write(22); b.Write(png);
        }
    }
    // Perform disk and network work off the UI thread. Never ask for elevation.
    static void Work(string msg,Action action) {
        using(Form w=new Form()) using(BackgroundWorker job=new BackgroundWorker()) {
            w.Text=Title; w.StartPosition=FormStartPosition.CenterScreen; w.ControlBox=false;
            w.FormBorderStyle=FormBorderStyle.FixedDialog; w.ClientSize=new Size(480,96);
            w.Controls.Add(new Label {Text=msg, Left=18,Top=16,Width=446,Height=38});
            w.Controls.Add(new ProgressBar {Style=ProgressBarStyle.Marquee,Left=18,Top=60,Width=444,Height=16});
            Exception failure=null;
            job.DoWork+=delegate { action(); };
            job.RunWorkerCompleted+=delegate(object s,RunWorkerCompletedEventArgs e){failure=e.Error;w.Close();};
            w.Shown+=delegate {job.RunWorkerAsync();};
            w.ShowDialog();
            if(failure!=null) throw failure;
        }
    }
    static void Install() {
        string src=Environment.CurrentDirectory;
        string dir=join(Home,"Build160-"+Guid.NewGuid().ToString("N").Substring(0,10));
        string dest=join(dir,"App");
        if(Ask("Step 1 of 4   |   Install for this user?\n\n"+Home+
            "\n\nThis adds Desktop and Start menu shortcuts. Save open jobs first. If the previous server is running, close it after saving. Your browser data is kept.",
            MessageBoxButtons.OKCancel)!=DialogResult.OK) return;
        string runtime=null;
        try {
            Work("Step 2 of 4   |   Installing the verified app and offline standards. This may take a minute.",delegate {
                Directory.CreateDirectory(join(dest,"freecad"));
                foreach(string file in new string[]{"desktop-server.py","desktop-server.cjs","study110.py","freecad/__init__.py","freecad/bridge.cjs",
                    "freecad/bridge.py","freecad/geometry.py","freecad/worker.py","FREECAD_SETUP.txt","SOLVER_GUIDE.txt"}) {
                    File.Copy(join(join(src,"App"),file),join(dest,file));
                }
                Extract(join(src,ApkName),join(dest,"web"));
                File.Copy(Application.ExecutablePath,join(dir,ProgramName));
                MakeIcon(dir);
            });
            Work("Step 3 of 4   |   Checking local server options...",delegate {runtime=Runtime(dir);});
            if(runtime==null && Ask("Step 3 of 4   |   Add the local CAD bridge?\n\nNo suitable Node.js or Python was found in standard locations. Download a private copy of Node.js 22.24.0 from nodejs.org for this app? Setup checks the SHA-256 digest before use.\n\nChoose No to use the built-in offline server. Native FreeCAD and CalculiX require their own installations.",
                MessageBoxButtons.YesNo)==DialogResult.Yes) {
                try {
                    Work("Downloading and verifying Node.js for this user...",delegate {
                        DownloadNode(join(dir,"node.exe"));
                        runtime=Runtime(dir);
                    });
                } catch(Exception e) {Ask(e.Message+"\n\nContinuing with the offline server.",MessageBoxButtons.OK);}
            }
        } catch {
            if(Directory.Exists(dir)) try {Directory.Delete(dir,true);}catch{}
            throw;
        }
        Shortcut(Environment.GetFolderPath(Environment.SpecialFolder.Programs),dir);
        Shortcut(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),dir);
        string service=runtime==null ? "Built-in offline server. External CAD and solver services are unavailable." : "Local server using "+Path.GetFileName(runtime)+".";
        if(Ask("Step 4 of 4   |   Installed\n\n"+service+"\n\nOpen Tank Engineer Pro from Desktop or Start. The tray icon lets you quit the server after saving.\n\nOpen now?",MessageBoxButtons.YesNo)==DialogResult.Yes)
            Process.Start(new ProcessStartInfo(join(dir,ProgramName)) {WorkingDirectory=dir,UseShellExecute=true});
    }
    // This server is only used when Node.js and Python are absent or fail to start.
    // It exposes the same file types and origin as the local desktop service. No executable endpoint.
    static Dictionary<string,string> types=new Dictionary<string,string> {
        {".html","text/html; charset=utf-8"},{".js","application/javascript; charset=utf-8"},
        {".css","text/css; charset=utf-8"},{".webmanifest","application/manifest+json"},
        {".wasm","application/wasm"},{".gz","application/gzip"},{".png","image/png"},
        {".txt","text/plain; charset=utf-8"},{".md","text/plain; charset=utf-8"}
    };
    static Dictionary<string,string> files=new Dictionary<string,string>(StringComparer.Ordinal);
    static void Index(string path) {
        if((File.GetAttributes(path)&FileAttributes.ReparsePoint)!=0) return;
        foreach(string sub in Directory.GetDirectories(path)) Index(sub);
        foreach(string p in Directory.GetFiles(path)) {
            if(types.ContainsKey(Path.GetExtension(p)) && (File.GetAttributes(p)&FileAttributes.ReparsePoint)==0)
                files[p.Substring(Web.Length).Replace('\\','/')]=p;
        }
    }
    static void Reply(Stream s,string status,string mime,byte[] body,bool head) {
        string hdr="HTTP/1.1 "+status+"\r\nContent-Type: "+mime+"\r\nContent-Length: "+body.Length+
            "\r\nConnection: close\r\nCache-Control: no-store, no-cache, must-revalidate\r\nX-Content-Type-Options: nosniff"+
            "\r\nReferrer-Policy: no-referrer\r\nX-Frame-Options: DENY\r\n\r\n";
        byte[] h=Encoding.ASCII.GetBytes(hdr);
        s.Write(h,0,h.Length);
        if(!head) s.Write(body,0,body.Length);
    }
    static void Handle(object state) {
        using(TcpClient c=(TcpClient)state) {
            try {
                c.SendTimeout=8000; c.ReceiveTimeout=3000;
                NetworkStream s=c.GetStream();
                byte[] b=new byte[16384]; int n=0;
                var watch=Stopwatch.StartNew();
                while(n<b.Length && watch.ElapsedMilliseconds<3500) {
                    int a=s.Read(b,n,b.Length-n);
                    if(a==0) return;
                    n+=a;
                    string hdr=Encoding.ASCII.GetString(b,0,n);
                    int end=hdr.IndexOf("\r\n\r\n",StringComparison.Ordinal);
                    if(end<0) continue;
                    string[] lines=hdr.Substring(0,end).Split(new string[]{"\r\n"},StringSplitOptions.None);
                    string[] first=lines[0].Split(' ');
                    if(first.Length!=3 || (first[2]!="HTTP/1.1" && first[2]!="HTTP/1.0")) return;
                    int hosts=0;
                    for(int i=1;i<lines.Length;i++) {
                        int colon=lines[i].IndexOf(':');
                        if(colon<1 || Char.IsWhiteSpace(lines[i][0])) return;
                        if(String.Equals(lines[i].Substring(0,colon).Trim(),"Host",StringComparison.OrdinalIgnoreCase)) {
                            if(lines[i].Substring(colon+1).Trim()!=Host) {
                                Reply(s,"403 Forbidden","text/plain",new byte[0],true); return;
                            }
                            hosts++;
                        }
                    }
                    string target=first[1].Split('?')[0], path;
                    bool head=first[0]=="HEAD";
                    if(target=="/") target="/index.html";
                    if(hosts!=1) Reply(s,"403 Forbidden","text/plain",new byte[0],true);
                    else if(!head && first[0]!="GET") Reply(s,"405 Method Not Allowed","text/plain",new byte[0],true);
                    else if(target=="/__tank_engineer_desktop") Reply(s,"200 OK","text/plain",Encoding.UTF8.GetBytes(Marker),head);
                    else if(files.TryGetValue(target,out path)) Reply(s,"200 OK",types[Path.GetExtension(path)],File.ReadAllBytes(path),head);
                    else Reply(s,"404 Not Found","text/plain",new byte[0],true);
                    return;
                }
            } catch(IOException){} catch(SocketException){} catch(UnauthorizedAccessException){}
        }
    }
    static void Offline() {
        Index(Web);
        listener=new TcpListener(IPAddress.Loopback,8751);
        listener.ExclusiveAddressUse=true;
        listener.Start(24);
        Thread t=new Thread(new ThreadStart(delegate {
            try { while(true) ThreadPool.QueueUserWorkItem(Handle,listener.AcceptTcpClient()); }
            catch(SocketException){} catch(ObjectDisposedException){} catch(InvalidOperationException){}
        }));
        t.IsBackground=true; t.Start();
        mode="Offline server - external CAD and solver bridges unavailable";
    }
    static bool Ready() {
        try {
            HttpWebRequest req=(HttpWebRequest)WebRequest.Create(Base+"/__tank_engineer_desktop");
            req.Proxy=null; req.Timeout=1200; req.ReadWriteTimeout=1200; req.AllowAutoRedirect=false; req.KeepAlive=false;
            using(HttpWebResponse res=(HttpWebResponse)req.GetResponse())
            using(StreamReader r=new StreamReader(res.GetResponseStream())) {
                if(res.StatusCode!=HttpStatusCode.OK || res.ContentLength!=Marker.Length) return false;
                return r.ReadToEnd()==Marker;
            }
        } catch(WebException) {return false;} catch(IOException) {return false;}
    }
    static void Open() {
        try { Process.Start(new ProcessStartInfo(Url) {UseShellExecute=true}); }
        catch { Ask("Open this address in your browser:\n"+Url,MessageBoxButtons.OK); }
    }
    static void StopChild() {
        if(child==null) return;
        try {if(!child.HasExited) {child.Kill();child.WaitForExit(3000);}}
        catch(InvalidOperationException){} finally {child.Dispose(); child=null;}
    }
    static void StartServer() {
        string rt=Runtime(Here);
        if(rt!=null) {
            bool python=String.Equals(Path.GetFileName(rt),"python.exe",StringComparison.OrdinalIgnoreCase);
            string args=python ? "-B desktop-server.py --no-browser" : "desktop-server.cjs --no-browser";
            try {
                child=Hidden(rt,args,AppDir);
                for(int i=0;i<120 && !child.HasExited;i++) {
                    if(Ready()) { mode=python ? "Python local server":"Node.js local server";return; }
                    Thread.Sleep(100);
                }
            } catch(Win32Exception) {}
            StopChild();
        }
        Offline();
        if(!Ready()) throw new IOException("The offline server did not pass its startup check.");
    }
    static void Run() {
        CheckFiles(Web);
        if(Ready()) {Open();return;}
        TcpListener test=new TcpListener(IPAddress.Loopback,8751);
        test.ExclusiveAddressUse=true;
        try {test.Start();}
        catch(SocketException) {
            if(Ready()) {Open();return;}
            throw new IOException("Port 8751 is occupied by another version or app. Save your work, quit the older server using its tray icon or Ctrl+C in the original window, then reopen Tank Engineer Pro. Your browser data has been kept.");
        } finally {test.Stop();}
        StartServer();
        using(NotifyIcon tray=new NotifyIcon())
        using(ContextMenuStrip menu=new ContextMenuStrip())
        using(System.Windows.Forms.Timer pulse=new System.Windows.Forms.Timer()) {
            tray.Icon=SystemIcons.Application;
            try {tray.Icon=new Icon(join(Here,"Tank.ico"));}catch{}
            tray.Text=Title+" 160";
            menu.Items.Add("Open Tank Engineer Pro",null,delegate{Open();});
            menu.Items.Add("Server status",null,delegate{Ask(mode+"\n"+Url+"\n\nInstalled files\n"+Here,MessageBoxButtons.OK);});
            menu.Items.Add("Quit server",null,delegate{
                if(Ask("Save open jobs and finish any running calculations first. Quit this local server now?",MessageBoxButtons.YesNo)==DialogResult.Yes)
                    Application.ExitThread();
            });
            tray.DoubleClick+=delegate{Open();};
            tray.ContextMenuStrip=menu; tray.Visible=true;
            if(listener!=null) tray.ShowBalloonTip(8000,Title,mode,ToolTipIcon.Info);
            pulse.Interval=3000;
            pulse.Tick+=delegate{
                if(child!=null && child.HasExited) {
                    pulse.Stop();
                    Ask("The local process stopped. Open Tank Engineer Pro again to restart it.",MessageBoxButtons.OK);
                    Application.ExitThread();
                }
            };
            pulse.Start();
            Open();
            Application.Run();
            tray.Visible=false;
        }
    }
    [STAThread]
    public static int Main(string[] args) {
        Application.EnableVisualStyles();
        try {
            if(args.Length==1 && args[0]=="--install") Install();
            else {
                // Serialise cold starts. A second click may open a browser without creating a second service.
                using(Mutex m=new Mutex(false,@"Local\TankEngineerPro160")) {
                    bool owned=false;
                    try { owned=m.WaitOne(0); } catch(AbandonedMutexException) {owned=true;}
                    if(!owned) {
                        for(int i=0;i<180;i++){if(Ready()){Open();return 0;} Thread.Sleep(100);}
                        throw new IOException("Another launch is pending. Check the Tank Engineer Pro tray icon.");
                    }
                    try {Run();}finally{m.ReleaseMutex();}
                }
            }
            return 0;
        } catch(Exception e) {
            MessageBox.Show(e.Message,Title+"  |  "+Version,MessageBoxButtons.OK,MessageBoxIcon.Error);
            return 1;
        } finally {
            StopChild();
            if(listener!=null) listener.Stop();
        }
    }
}
