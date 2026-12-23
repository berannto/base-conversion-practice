const R=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const hx=n=>n.toString(16)
    .toUpperCase();
const bin=n=>n.toString(2);
const b8=n=>n.toString(2)
    .padStart(8,'0');
const inv=s=>[...s]
    .map(c=>c==='1'?'0':'1')
    .join('');
   //  ↑ここはシフト演算を追加するときに使用、もしエラーが出たらこの文を削除してみる？
const pad4=s=>s
    .padStart(Math.ceil(s.length/4)*4,'0');

function divEx(n,base){
    let s='',x=n,r=[];
    while(x>0){
    const q=Math.floor(x/base),
    m=x%base;
    s+=x+' ÷ '+base+' = '+q+' 余り '+m+(base===16&&m>9?'（'+hx(m)+'）':'')+'<br>'; 
     // ここがエラーが出やすいので改行はしないようにする。HTML上の表記と計算式を一緒にしているから
    r.unshift(hx(m));
    x=q;
  }
  return s+'余りを<b>下から上へ</b>読む → <b>'+r.join('')+'</b>';
  //  波括弧を使ってないから改行禁止
}


const M={
  d2b:{
    label:'10進→2進',
    tip:'割り算の余りは「下から上へ」',
    gen(){
      const n=R(5,255);
      return{
        q:'次の10進数を2進数にする=半角入力=',
         num:String(n),
        a:bin(n),
    ex:divEx(n,2)
     };
 }
 },
  
  
  b2d:{
    label:'2進→10進',
    tip:'右から 1, 2, 4, 8, 16… と重みを付け、1の桁だけ足します。',
    gen(){
      const n=R(5,255),
    b=bin(n),
    L=b.length,
    t=[];
      for(let i=0;i<L;i++){
        if(b[i]==='1')t
        .push(2**(L-1-i));
      }
      return{
    q:'次の2進数を10進数にする=半角入力=',
    num:b,
    a:String(n),
    ex:'1になっている桁の重み：<br>'+t.join(' + ')+' = <b>'+n+'</b>'};
    //  ここもエラーが出やすいので改行禁止、HTMLの表記と計算式を一緒にしているため
    }
  },
  
  
  d2h:{
    label:'10進→16進',
    tip:'16で割った余りが10以上なら A〜F に直します。',
    gen(){
      const n=R(17,2000);
      return{
        q:'次の10進数を16進数にする=半角入力=',
    num:String(n),
    a:hx(n),
    ex:divEx(n,16)
    };
    }
 },
  
  
  h2d:{
    label:'16進→10進',
    tip:'各桁に 16の累乗（1, 16, 256…）を掛けて足します。A〜F は 10〜15 です。',
    gen(){
      const n=R(17,1000),
    h=hx(n),
    L=h.length;
      const t=h.split('').map((c,i)=>c+'('+parseInt(c,16)+')×'+16**(L-1-i));
      // 計算式と文字列になっているので改行注意
      return{
    q:'次の16進数を10進数にする=半角入力=',
    num:h,
    a:String(n),
    ex:t.join(' + ')+' = <b>'+n+'</b>'};
    }
  },
  
  
  b2h:{
    label:'2進→16進',
    tip:'右から4桁ずつ区切り、足りない左側は 0 で埋める',
    gen(){
      const n=R(16,1023),
     b=bin(n),
     g=pad4(b)
    .match(/.{4}/g);
      return{
        q:'次の2進数を16進数にする=半角入力=',
        num:b,
        a:hx(n),
        ex:'右から4桁ずつ区切る：'+g.join(' ')+'<br>'+g.map(x=>x+' → '+hx(parseInt(x,2))).join('<br>')+'<br>答え：<b>'+hx(n)+'</b>'
        // エラー多発するので改行禁止
      };
    }
  },
  
  
  h2b:{
    label:'16進→2進',
    tip:'1桁ごとに、4桁の2進数に直して並べる',
    gen(){
      const n=R(16,255),h=hx(n);
      return{
        q:'次の16進数を2進数にする=半角入力=',
        num:h,
        a:bin(n),
        ex:h.split('').map(c=>c+' → '+parseInt(c,16).toString(2).padStart(4,'0')).join('<br>')+'<br>つなげる：'+pad4(bin(n))+'（先頭の0は省略して <b>'+bin(n)+'</b>）'
        //  
      };
    }
  }
};


let mode='d2b',cur,ok=0,tot=0,done=false;

const $=id=>document.getElementById(id);
const norm=s=>s.trim().replace(/\s/g,'').toUpperCase().replace(/^0+(?=.)/,'');

function next(){
  cur=M[mode].gen();
  done=false;
  $('q').textContent=cur.q;
  $('num').textContent=cur.num;
  $('tip').textContent=M[mode].tip;
  $('ans').value='';
  $('res').textContent='';
  $('ex').hidden=true;
  $('ans').focus();
}

function check(){
  if(done||!$('ans').value.trim())return;
  done=true;
  tot++;
  const good=norm($('ans').value)===norm(cur.a);
  if(good)ok++;
  $('res').className=good?'ok':'ng';
  $('res').textContent=good?'正解です':'不正解。正しい答えは '+cur.a;
  $('ex').innerHTML=cur.ex;
  $('ex').hidden=false;
  $('score').textContent='正解 '+ok+' / '+tot+'問';
}

const box=$('modes');
Object.keys(M).forEach(k=>{
  const b=document.createElement('button');
  b.textContent=M[k].label;
  b.setAttribute('aria-pressed',k===mode);
  b.onclick=()=>{
    mode=k;
    box.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
    next();
  };
  box.appendChild(b);
});

$('check').onclick=check;
$('next').onclick=next;
$('ans').addEventListener('keydown',e=>{
  if(e.key==='Enter'){
    if(done){next();}else{check();}
  }
});

next();