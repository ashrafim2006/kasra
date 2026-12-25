using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Windows.Forms;

[assembly: ComVisible(true)]
namespace Kasra {
    [ComImport, Guid("B65AD801-ABAF-11D0-BB8B-00A0C90F2744"), InterfaceType(ComInterfaceType.InterfaceIsDual)]
    public interface IExtensibility {
        // Office owns the optional SAFEARRAY**. Never marshal or modify this unused pointer.
        [DispId(1)] void OnConnection([MarshalAs(UnmanagedType.IDispatch)] object application, int mode, [MarshalAs(UnmanagedType.IDispatch)] object addin, IntPtr custom);
        [DispId(2)] void OnDisconnection(int mode, IntPtr custom);
        [DispId(3)] void OnAddInsUpdate(IntPtr custom);
        [DispId(4)] void OnStartupComplete(IntPtr custom);
        [DispId(5)] void OnBeginShutdown(IntPtr custom);
    }
    [ComImport, Guid("000C0396-0000-0000-C000-000000000046"), InterfaceType(ComInterfaceType.InterfaceIsDual)]
    public interface IRibbon { [DispId(1)] string GetCustomUI(string ribbonID); }

    [Guid("1898B3E1-3342-45B3-9039-2F912CAF3D14"), InterfaceType(ComInterfaceType.InterfaceIsIDispatch)]
    public interface IActions {
        [DispId(10)] void Insert(object control);
        [DispId(11)] void ConvertLatex(object control);
    }

    [Guid("790BD0FE-A437-4DBC-B87A-EFFEDECFD9DA"), ProgId("Kasra.Word"),
     ClassInterface(ClassInterfaceType.None), ComDefaultInterface(typeof(IActions))]
    public class Ribbon : IExtensibility, IRibbon, IActions {
        dynamic word;
        public void OnConnection(object application,int mode,object addin,IntPtr custom) { word = application; }
        public void OnDisconnection(int mode,IntPtr custom) { word = null; }
        public void OnAddInsUpdate(IntPtr custom) {}
        public void OnStartupComplete(IntPtr custom) {}
        public void OnBeginShutdown(IntPtr custom) {}
        public string GetCustomUI(string ribbonID) {
            var file = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Kasra","language");
            bool en = File.Exists(file) && File.ReadAllText(file) == "en";
            return String.Format(@"<customUI xmlns='http://schemas.microsoft.com/office/2009/07/customui'>
             <ribbon><tabs><tab id='KasraTab' label='{0}'><group id='KasraGroup' label='{1}'>
             <button id='KasraInsert' label='{2}' imageMso='EquationInsertNew' size='large' onAction='Insert'/>
             <button id='KasraConvert' label='{3}' imageMso='ReplaceDialog' size='large' onAction='ConvertLatex'/>
             </group></tab></tabs></ribbon></customUI>", en?"Kasra":"کسرا", en?"Formulas":"فرمول‌ها",
                en?"Insert formula":"درج فرمول", en?"Convert LaTeX":"تبدیل لاتک");
        }
        void Launch(string mode) {
            try {
                string exe = Path.Combine(Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location),"Kasra.exe");
                Process.Start(exe,mode+" "+word.ActiveWindow.Hwnd);
            } catch(Exception e) { MessageBox.Show(e.Message,"Kasra"); }
        }
        public void Insert(object control) { Launch("--insert"); }
        public void ConvertLatex(object control) { Launch("--convert"); }
    }
}
