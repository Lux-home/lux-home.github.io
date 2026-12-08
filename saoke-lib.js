/* LUXHOME — bộ đọc SAO KÊ ngân hàng dùng chung (chép từ checkin.html): đọc Excel/CSV, giải mã file BIDV có mật khẩu ngay trên máy, nhận dạng mã căn trong nội dung CK */
function ttKhongDau(s){ return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toUpperCase(); }
function napThuVien(cb){
  if(window.XLSX) return cb();
  var sc=document.createElement('script'); sc.src='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
  sc.onload=cb; sc.onerror=function(){ toast('❌ Không tải được bộ đọc Excel — kiểm tra mạng'); }; document.head.appendChild(sc);
}
function hdrKey(v){ return String(v==null?'':v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]/g,'').toUpperCase(); }
function kp2(n){ return ('0'+n).slice(-2); }
function kpDate(s){ var m=String(s||'').match(/^(\d{2})\/(\d{2})\/(\d{4})$/); if(!m) return null; var d=new Date(+m[3],+m[2]-1,+m[1]); return d.getDate()===+m[1]&&d.getMonth()===+m[2]-1?d:null; }
function ttRoomRe(room){
  var p=String(room||'').toUpperCase().split('-'); if(p.length<2) return null;
  var num=p[1].replace(/^T/,'');
  return new RegExp('(^|[^0-9A-Z])(P|PHONG\\s?)?'+p[0].replace(/[^0-9A-Z]/g,'')+'[^0-9A-Z]{0,4}(TOA\\s*)?(NHA\\s*)?T?[^0-9A-Z]{0,3}'+num+'(?![0-9])');
}
function ttB64(s){ var b=atob(s), u=new Uint8Array(b.length); for(var i=0;i<b.length;i++) u[i]=b.charCodeAt(i); return u; }
function ttCat(a,b){ var o=new Uint8Array(a.length+b.length); o.set(a,0); o.set(b,a.length); return o; }
function ttU32(n){ return new Uint8Array([n&255,(n>>>8)&255,(n>>>16)&255,(n>>>24)&255]); }
function ttGiaiMa(buf, pw){
  var u=new Uint8Array(buf), cfb=XLSX.CFB.read(u,{type:'array'});
  var ei=XLSX.CFB.find(cfb,'EncryptionInfo'), ep=XLSX.CFB.find(cfb,'EncryptedPackage');
  if(!ei||!ep) return Promise.reject(new Error('Không phải file Excel có mật khẩu'));
  var info=new Uint8Array(ei.content), pkg=new Uint8Array(ep.content);
  if(!(info[0]===4 && info[2]===4)) return Promise.reject({ chuan:true });          // không phải Agile
  var xml=new TextDecoder('utf-8').decode(info.slice(8));
  var doc=new DOMParser().parseFromString(xml,'application/xml');
  var kd=doc.getElementsByTagName('keyData')[0], ek=doc.getElementsByTagNameNS('*','encryptedKey')[0];
  var A=function(el,k){ return el.getAttribute(k); };
  var hn=function(h){ return ({SHA1:'SHA-1','SHA-1':'SHA-1',SHA256:'SHA-256','SHA-256':'SHA-256',SHA384:'SHA-384',SHA512:'SHA-512','SHA-512':'SHA-512'})[String(h).toUpperCase()]||'SHA-512'; };
  var C=crypto.subtle, H=hn(A(ek,'hashAlgorithm')), spin=+A(ek,'spinCount'), salt=ttB64(A(ek,'saltValue')), kb=+A(ek,'keyBits')/8, bs=+A(ek,'blockSize');
  var pwb=new Uint8Array(pw.length*2); for(var i=0;i<pw.length;i++){ var c=pw.charCodeAt(i); pwb[2*i]=c&255; pwb[2*i+1]=c>>8; }
  var dg=function(alg,d){ return C.digest(alg,d).then(function(x){ return new Uint8Array(x); }); };
  var vua=function(h,n,pad){ var o=new Uint8Array(n); o.fill(pad); o.set(h.slice(0,n)); return o; };
  var aesRaw=function(key,iv,data){                // AES-CBC không padding (WebCrypto cần padding → thêm 1 block giả)
    return C.importKey('raw',key,'AES-CBC',false,['encrypt','decrypt']).then(function(k){
      var last=data.slice(data.length-16);
      return C.encrypt({name:'AES-CBC',iv:last},k,new Uint8Array(0)).then(function(pad){
        return C.decrypt({name:'AES-CBC',iv:iv},k,ttCat(data,new Uint8Array(pad))).then(function(x){ return new Uint8Array(x); });
      });
    });
  };
  var h=dg(H,ttCat(salt,pwb)), i0=0;
  function lap(x){                                  // 100.000 vòng băm (chia nhỏ để không treo màn hình)
    var p=Promise.resolve(x);
    for(var k=0;k<200 && i0<spin;k++,i0++){ (function(j){ p=p.then(function(y){ return dg(H,ttCat(ttU32(j),y)); }); })(i0); }
    return p.then(function(y){ return i0<spin ? new Promise(function(r){ setTimeout(function(){ r(lap(y)); },0); }) : y; });
  }
  return h.then(lap).then(function(hf){
    var blk=new Uint8Array([0x14,0x6e,0x0b,0xe7,0xab,0xac,0xd0,0xd6]);
    return dg(H,ttCat(hf,blk)).then(function(d){
      return aesRaw(vua(d,kb,0x36), vua(salt,bs,0x36), ttB64(A(ek,'encryptedKeyValue')));
    });
  }).then(function(ikey){
    ikey=ikey.slice(0,+A(kd,'keyBits')/8);
    var kH=hn(A(kd,'hashAlgorithm')), kSalt=ttB64(A(kd,'saltValue')), kBs=+A(kd,'blockSize');
    var size=pkg[0]+pkg[1]*256+pkg[2]*65536+pkg[3]*16777216+(pkg[4]+pkg[5]*256)*4294967296, data=pkg.slice(8), parts=[], seg=0, jobs=[];
    for(var off=0; off<data.length; off+=4096, seg++){
      (function(s,chunk){
        jobs.push(dg(kH,ttCat(kSalt,ttU32(s))).then(function(ivh){ return aesRaw(ikey, vua(ivh,kBs,0x36), chunk); }).then(function(p){ parts[s]=p; }));
      })(seg, data.slice(off, Math.min(off+4096, data.length)));
    }
    return Promise.all(jobs).then(function(){
      var out=new Uint8Array(size), pos=0;
      parts.forEach(function(p){ var n=Math.min(p.length,size-pos); out.set(p.slice(0,n),pos); pos+=n; });
      if(!(out[0]===0x50 && out[1]===0x4B)) throw { canMK:true, sai:true };
      return out.buffer;
    });
  });
}
var TT_PW=""; try{ TT_PW=localStorage.getItem("tt_skpw")||""; }catch(e){}
var ttXPlib=null;
function ttXP(){
  return ttXPlib || (ttXPlib=new Promise(function(ok,no){
    var s=document.createElement('script'); s.src='https://cdn.jsdelivr.net/npm/xlsx-populate@1.21.0/browser/xlsx-populate.min.js';
    s.onload=function(){ ok(window.XlsxPopulate); }; s.onerror=function(){ ttXPlib=null; no(new Error('Không tải được bộ mở file có mật khẩu, kiểm tra mạng')); };
    document.head.appendChild(s);
  }));
}
function ttDocSaoKe(file, pw){
  return new Promise(function(ok,no){
    if(!/\.(xlsx|xls|xlsm|csv)$/i.test(file.name)) return no(new Error('"'+file.name+'" không phải file sao kê Excel/CSV. Tải sao kê từ ngân hàng dạng Excel (.xlsx/.xls) rồi chọn lại.'));
    var rd=new FileReader();
    rd.onerror=function(){ no(new Error('Không đọc được file')); };
    rd.onload=function(e){
      var buf=e.target.result, u=new Uint8Array(buf);
      var khoa=/\.xls[xm]$/i.test(file.name) && u[0]===0xD0 && u[1]===0xCF && u[2]===0x11 && u[3]===0xE0;
      var mo = !khoa ? Promise.resolve(buf)
        : (!pw ? Promise.reject({ canMK:true })
          : new Promise(function(r){ napThuVien(r); }).then(function(){ return ttGiaiMa(buf, pw); })
              .catch(function(e){
                if(e && e.chuan) return ttXP().then(function(XP){ return XP.fromDataAsync(buf,{ password:pw }); })
                  .catch(function(){ throw { canMK:true, sai:true }; }).then(function(wb){ return wb.outputAsync('arraybuffer'); });
                if(e && e.canMK) throw e;
                throw { canMK:true, sai:true };
              }));
      mo.then(function(b2){
        napThuVien(function(){
          try{
            var wb; try{ wb=XLSX.read(new Uint8Array(b2),{type:'array',cellDates:false}); }catch(err){ throw new Error('File "'+file.name+'" bị lỗi, không đọc được.'); }
            ok(ttDocWB(wb, file));
          }catch(err){ no(err); }
        });
      }).catch(no);
    };
    rd.readAsArrayBuffer(file);
  });
}
function ttDocWB(wb, file){
        var out=[], timThay=false;
        wb.SheetNames.forEach(function(sn){
          var A=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,raw:true,defval:''}), hr=-1, c={};
          for(var i=0;i<Math.min(A.length,40) && hr<0;i++){
            var m={}; A[i].forEach(function(v,j){
              var k=hdrKey(v);
              if(!k) return;
              if(m.ngay==null && /^(NGAYGIAODICH|NGAYGD|TRANSACTIONDATE|NGAYHIEULUC|NGAYHACHTOAN|NGAY|DATE|POSTINGDATE|EFFECTIVEDATE|THOIGIAN|NGAYTHOIGIAN)/.test(k)) m.ngay=j;
              else if(m.co==null && /(GHICO|CREDIT|TIENVAO|PHATSINHCO|SOTIENCO|^CO$|^COVND$)/.test(k)) m.co=j;
              else if(m.no==null && /(GHINO|DEBIT|TIENRA|PHATSINHNO|SOTIENNO|^NO$|^NOVND$)/.test(k)) m.no=j;
              else if(m.tien==null && /^(SOTIEN|AMOUNT|SOTIENGIAODICH|GIATRI)/.test(k)) m.tien=j;
              else if(m.nd==null && /(NOIDUNG|MOTA|DIENGIAI|DESCRIPTION|REMARK|CHITIET|TRANSACTIONDETAIL|NARRATIVE|DETAILS)/.test(k)) m.nd=j;
              else if(m.ten==null && /(TENDOIUNG|CORRESPONDENTNAME|TENNGUOICHUYEN|NGUOICHUYEN|TENTAIKHOANDOIUNG)/.test(k)) m.ten=j;
            });
            if(m.ngay!=null && (m.co!=null || m.tien!=null) && m.nd!=null){ hr=i; c=m; }
          }
          if(hr<0) return;
          timThay=true;
          for(var r=hr+1;r<A.length;r++){
            var row=A[r], so=ttTien(c.co!=null?row[c.co]:row[c.tien]);
            if(!(so>0)) continue;
            var ng=ttNgaySK(row[c.ngay]); if(!ng) continue;
            out.push({ ngay:ng, so:Math.round(so), nd:String(row[c.nd]||'').replace(/\s+/g,' ').trim(), ten:c.ten!=null?String(row[c.ten]||'').trim():'', file:file.name });
          }
        });
        if(!timThay) throw new Error('File "'+file.name+'" không đúng định dạng sao kê: không thấy đủ các cột Ngày giao dịch, Số tiền ghi có (tiền vào) và Nội dung.');
        if(!out.length) throw new Error('File "'+file.name+'" không có giao dịch tiền vào nào.');
        return out;
}
function ttTien(v){
  if(typeof v==='number') return v;
  var s=String(v||'').replace(/\s|VND|VNĐ|đ/gi,''); if(!s) return 0;
  if(/^[+-]?\d{1,3}([.,]\d{3})+([.,]\d{1,2})?$/.test(s)){ s=s.replace(/[.,](\d{1,2})$/,''); s=s.replace(/[.,]/g,''); }
  else s=s.replace(/,/g,'');
  var n=Number(s); return isFinite(n)?n:0;
}
function ttNgaySK(v){
  if(typeof v==='number' && v>20000 && v<80000){ var d=XLSX.SSF.parse_date_code(v); return d?kp2(d.d)+'/'+kp2(d.m)+'/'+d.y:''; }
  var s=String(v||'').trim(), m=s.match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);
  if(m) return kp2(+m[1])+'/'+kp2(+m[2])+'/'+m[3];
  m=s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/); if(m) return kp2(+m[3])+'/'+kp2(+m[2])+'/'+m[1];
  return '';
}
var TT_COC=/(^|[^A-Z])(COC|DAT COC|TIEN COC|DEPOSIT|BOOK|BOOKING|GIU PHONG|GIU CHO|DAT CHO|ZALOG|PREDOPLAT)([^A-Z]|$)|ЗАЛОГ|ДЕПОЗИТ|БРОН|ПРЕДОПЛАТ/,
    TT_THUE=/(^|[^A-Z])(TIEN NHA|TIEN PHONG|TIEN THUE|THUE NHA|THUE PHONG|THANH TOAN|RENT|RENTAL|PAYMENT|ARENDA|OPLATA|THANG)([^A-Z]|$)|АРЕНД|ОПЛАТ|КВАРТИР/;
