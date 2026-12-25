using System;
using System.IO;
using System.Text;
using System.Collections.Generic;

namespace Kasra {
    // MTEF v5 raw streams, structural import only. Unknown constructs fail closed.
    public sealed class Mtef {
        readonly BinaryReader reader;
        Mtef(byte[] bytes) { reader=new BinaryReader(new MemoryStream(bytes)); }
        public static string Read(byte[] bytes) {
            var stream=new Mtef(bytes);
            using(stream.reader) {
                if(stream.Byte()!=5) throw Unsupported();
                stream.Skip(4);
                stream.Name();
                stream.Byte();
                var result=stream.List(0,null);
                if(stream.reader.BaseStream.Position!=bytes.Length || result.Length==0) throw Unsupported();
                return result;
            }
        }
        static InvalidDataException Unsupported() { return new InvalidDataException("ساختار پشتیبانی نمی‌شود / Unsupported MTEF structure"); }
        int Byte() { return reader.ReadByte(); }
        int Number() { int b=Byte(); return b==255?reader.ReadUInt16():b; }
        void Skip(int n) { for(int i=0;i<n;i++) Byte(); }
        void Name() { while(Byte()!=0) {} }
        void Dimensions() {
            int n=Byte();
            while(n>0) {
                int b=Byte();
                if((b>>4)==15) n--;
                if((b&15)==15 && n>0) n--;
            }
        }
        int Options() {
            int bits=Byte();
            if((bits&8)!=0 && reader.ReadUInt16()==0x8080) Skip(4);
            return bits;
        }
        string List(int level,List<string> slots) {
            if(level>48) throw Unsupported();
            var text=new StringBuilder();
            while(true) {
                int type=Byte();
                if(type==0) return text.ToString();
                if(type>=10 && type<=14) continue;
                switch(type) {
                    case 1:
                        int flags=Options();
                        if((flags&4)!=0) Skip(2);
                        if((flags&2)!=0) throw Unsupported();
                        string line=(flags&1)!=0?"":List(level+1,null);
                        if(slots!=null) slots.Add(line); else text.Append(line);
                        break;
                    case 2:
                        int opt=Options();
                        if((opt&33)!=0 || slots!=null) throw Unsupported();
                        Number();
                        char ch=(char)reader.ReadUInt16();
                        if((opt&4)!=0) Skip(1);
                        if((opt&16)!=0) Skip(2);
                        if(char.IsControl(ch) || char.IsSurrogate(ch) || (ch>=0xe000 && ch<=0xf8ff) || "\\%#$^_&~".IndexOf(ch)>=0) throw Unsupported();
                        if(ch=='{' || ch=='}') text.Append('\\');
                        text.Append(ch);
                        break;
                    case 3:
                        if(slots!=null) throw Unsupported();
                        Options();
                        int selector=Byte();
                        if(Byte()!=0) throw Unsupported();
                        Byte();
                        var parts=new List<string>();
                        List(level+1,parts);
                        if(parts.Count!=2) throw Unsupported();
                        string a="{"+parts[0]+"}", b="{"+parts[1]+"}";
                        switch(selector) {
                            case 10: if(parts[1]!="") throw Unsupported(); text.Append(@"\sqrt"+a); break;
                            case 11: text.Append(@"\frac"+a+b); break;
                            case 27: text.Append("_"+a); break;
                            case 28: text.Append("^"+b); break;
                            case 29: text.Append("_"+a+"^"+b); break;
                            default: throw Unsupported();
                        }
                        break;
                    case 8: Number(); Byte(); break;
                    case 9: int size=Byte(); Skip(size==101?2:size==100?3:1); break;
                    case 15: Number(); break;
                    case 17: Number(); Name(); break;
                    case 18:
                        Byte(); Dimensions(); Dimensions();
                        for(int i=Byte();i>0;i--) if(Number()!=0) Byte();
                        break;
                    case 19: Name(); break;
                    default: throw Unsupported();
                }
            }
        }
    }
}
