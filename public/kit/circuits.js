'use strict'
// Cách nối từng mạch trong giáo trình bằng linh kiện có trên kit, kèm các phép đo của phiếu.
// steps: [chốt, chốt, giải thích]. meas: [mã ô, tên, kiểu đo, que đỏ, que đen, đơn vị].
// Với phép đo dòng, que đỏ là chốt cần mở dây và 'vào' hoặc 'ra' là chiều dòng qua chốt đó.
const KitBook=(()=>{
const G13='Các chốt GND trên bo đã nối chung, dùng chốt nào gần cũng được.'
const LOAD=[['R1308','10 kΩ'],['R1306','4,7 kΩ'],['R1305','1 kΩ'],['R1601','100 Ω']]
const loads=LOAD.map(([k,l])=>({name:l,load:k}))
const book={1:{},2:{},3:{},11:{},12:{},13:{},IC:{},thi:{}}

/* ---------- Bài 1: đo rời ngay trên bo ---------- */
const R1=['R301','R402','R403','R1302','R1306','R1307','R1207','R1208','R1204','R1206','R1601']
const value=k=>KitBoard.byName[k]
const ohmCase=(k,l,n,o={})=>({name:l,...o,meas:[[n||'m',l,'ohm',k[0],k[1],o.u||'Ω']]})
const bare='Phép đo này không cần nối dây. Để nguồn tắt, đo thẳng lên hai chốt của linh kiện.'
Object.assign(book[1],{
 0:{title:'Đo điện trở',table:1,bare,cases:R1.map(k=>ohmCase([k+'.1',k+'.2'],k+' · '+value(k).text,'m',{nominal:value(k).value,u:value(k).value<1000?'Ω':value(k).value<1e6?'kΩ':'MΩ'}))},
 1:{title:'Đo biến trở',table:2,bare,knobs:{VR1301:2500,VR1601:5000,VR1503:80000,VR901:300},show:['VR1301','VR1601','VR1503','VR901'],
  cases:['VR1301','VR1601','VR1503','VR901'].map(k=>({name:k+' · '+value(k).text,nominal:value(k).value,meas:[['12','R giữa chân 1 và 2','ohm',k+'.1',k+'.2'],['23','R giữa chân 2 và 3','ohm',k+'.2',k+'.3'],['m','R giữa chân 1 và 3','ohm',k+'.1',k+'.3']].map(m=>[...m,value(k).value<5000?'Ω':'kΩ'])}))},
 2:{title:'Đo tụ',table:3,bare:bare+' Đồng hồ đo tụ qua hai dây, vặn núm về nấc tụ điện.',cases:['C1210','C502','C702','C1301','C501'].map(k=>({name:k+' · '+value(k).text+(value(k).kind==='C'?' µF':''),nominal:value(k).value,meas:[['m',k,'cap',k+'.+',k+'.−','µF']]}))},
 3:{title:'Thử diode và Zener',table:5,bare:bare+' Vặn về Ω rồi nhấn SELECT tới ký hiệu đi-ốt.',cases:['D301','D102','D501','D1201','DZ301','DZ1301'].map(k=>({name:k+' · '+value(k).text,table:k.startsWith('DZ')?8:5,meas:[['f','Chiều thuận, đỏ ở A','diode',k+'.A',k+'.K','V'],['r','Chiều ngược, đỏ ở K','diode',k+'.K',k+'.A','V']]}))},
 4:{title:'Thử cầu diode',table:6,bare,cases:[['~1','+'],['~2','+'],['−','~1'],['−','~2']].map(([a,k],i)=>({name:'Diode thứ '+(i+1)+' · '+a+' → '+k,row:i,meas:[['f','Chiều thuận','diode','D401.'+a,'D401.'+k,'V'],['r','Chiều ngược','diode','D401.'+k,'D401.'+a,'V']]}))},
 5:{title:'Thử LED',table:7,bare,plug:['LED302','LED1201'],cases:['LED302','LED1201'].map(k=>({name:k,meas:[['f','Chiều thuận','diode',k+'.A',k+'.K','V'],['r','Chiều ngược','diode',k+'.K',k+'.A','V']]}))},
 6:{title:'Thử transistor',table:9,bare,plug:['Q1301','Q1302'],cases:['Q1301','Q1302'].map(k=>({name:k+' · '+value(k).text,meas:[['BE','B đỏ, E đen','diode',k+'.B',k+'.E','V'],['BC','B đỏ, C đen','diode',k+'.B',k+'.C','V'],['EB','E đỏ, B đen','diode',k+'.E',k+'.B','V'],['CE','C đỏ, E đen','diode',k+'.C',k+'.E','V']]}))},
 7:{title:'Đo các nguồn trên kit',table:10,bare:'Bật nguồn rồi đo thẳng lên các chốt nguồn. Không cần nối dây, không chạm que nối tắt hai chốt.',power:1,vdc:5,show:['vdc'],cases:[['+5 V','V5','G5',0],['−5 V','N5','G11',1],['+12 V','P12','G12a',2],['−12 V','N14','G14a',3],['Chỉnh +','VP13','G13',4],['Chỉnh −','VN13','G13',5],['6 V~','AC6','AC0',7,1],['12 V~','AC12','AC0b',9,1],['18 V~','AC18','AC0',10,1],['24 V~','AC24','AC0',11,1]].map(([n,a,b,row,ac])=>({name:n,row,meas:[['m',n,ac?'vac':'vdc',a,b,'V']]}))},
 8:{title:'Đo áp và đo dòng của một điện trở',plug:[],steps:[['VP4','R402.1','Nguồn chỉnh được vào điện trở 1 kΩ.'],['R402.2','G4','Đầu dưới về GND.']],vdc:5,show:['vdc'],
  meas:[['dcV','Áp trên R402','vdc','R402.1','R402.2','V'],['dcI','Dòng qua R402','adc','R402.2','ra','mA']],note:['Đo áp thì đặt hai que song song với điện trở. Đo dòng thì phải mở dây và cho dòng chạy qua đồng hồ.']}
})

/* ---------- Bài 2: đặc tuyến X-Y ---------- */
const xy={ch1:['CH1 · X','AC0','R301.2'],ch2:['CH2 · Y','R301.1','R301.2'],xy:1,inv:1}
const va='Hai kẹp mass cùng đặt ở nút VA, giữa điện trở và linh kiện. Không kẹp mass vào 0~.'
Object.assign(book[2],{
 0:{title:'Diode 1N4007',steps:[['AC6','R301.1','6~ vào đầu trên của R301, 1 kΩ.'],['R301.2','D301.A','Điểm này là nút VA.'],['D301.K','AC0','K về 0~, dòng chỉ chạy một chiều.']],scope:xy,note:[va]},
 1:{title:'LED đỏ',plug:['LED302'],steps:[['AC12','D301.A','12~ lấy ở khối 6 vì hai chốt 12~ của khối 3 chỉ còn lỗ hàn. D301 chặn áp ngược cho LED.'],['D301.K','R301.1','Sau diode vào điện trở 1 kΩ.'],['R301.2','LED302.A','Điểm này là nút VA.'],['LED302.K','AC0','K của LED về 0~.']],scope:xy,note:[va]},
 2:{title:'Zener 4V7',steps:[['AC12','R301.1','12~ lấy ở khối 6, vào đầu trên của R301.'],['R301.2','DZ301.K','K của Zener quay về điện trở. Đây là nút VA.'],['DZ301.A','AC0','A của Zener về 0~.']],scope:xy,note:[va,'Kéo núm POSITION CH2 để bật INV nếu muốn dòng thuận vẽ lên trên. Phiếu tự ghi lại dấu của trục Y.']}
})

/* ---------- Bài 3: chỉnh lưu ---------- */
;[[0,10,0],[0,10,10],[0,10,100],[0,1,0],[0,1,100],[0,1,1000],[1,10,0],[1,10,100],[1,10,1000],[2,10,0],[2,10,1000],[3,10,1000]].forEach(([g,r,c],id)=>{
 const R=r===10?'R403':'R402',C={10:'C502',100:'C1210',1000:'C401'}[c],load=(r===10?'10 kΩ':'1 kΩ'),steps=[],o=(k,n,t,a,b)=>[k,n,t,a,b,'V']
 if(g===0)steps.push(['AC6b','D102.A','6~ vào A của D102.'],['D102.K',R+'.1','K ra tải '+load+'.'],[R+'.2','AC0b','Đầu dưới của tải về 0~.'])
 if(g===1)steps.push(['AC12','D102.A','Đầu 12~ vào A của D102.'],['AC0b','D101.A','Đầu 0~ vào A của D101.'],['D102.K',R+'.1','K của D102 ra tải.'],['D101.K','D102.K','Nối chung hai K.'],[R+'.2','AC6b','6~ là điểm giữa cuộn dây, dùng làm mốc.'])
 if(g===2)steps.push(['AC6','D401.~1','6~ vào một chân ~ của cầu.'],['AC0','D401.~2','0~ vào chân ~ còn lại.'],['D401.+',R+'.1','Cực + ra tải.'],['D401.−',R+'.2','Cực − về đầu dưới của tải.'])
 if(g===3)steps.push(['AC12','D401.~1','12~ vào cầu.'],['AC0','D401.~2','0~ vào cầu.'],['D401.+','R403.1','Nhánh dương tới tải trên.'],['D401.−','R404.2','Nhánh âm tới tải dưới.'],['AC6','R403.2','6~ là điểm giữa của nguồn đôi.'],['R403.2','R404.1','Hai tải nối chung ở điểm giữa.'],['R403.1','C401.+','Tụ trên, cực + ở nhánh dương.'],['R403.2','C401.−','Cực − của tụ trên về điểm giữa.'],['R404.1','C402.+','Tụ dưới, cực + ở điểm giữa.'],['R404.2','C402.−','Cực − ở nhánh âm.'])
 else if(c)steps.push([R+'.1',C+'.+','Cực + của tụ về phía K của diode.'],[R+'.2',C+'.−','Cực − của tụ về đầu còn lại của tải.'])
 const lo=g===3?'R403.2':R+'.2',hi=R+'.1',[u,z]=g===1?['AC12','AC6b']:g===3?['AC12','AC6']:g===2?['AC6','AC0']:['AC6b','AC0b']
 book[3][id]={title:['Bán kỳ','Toàn kỳ, điểm giữa','Cầu diode','Nguồn đôi'][g]+' · '+load+(c?' · '+c+' µF':''),steps,
  meas:[o('vi','Vi, xoay chiều vào','vac',u,z),...(g===3?[o('vi2','Vi₂, nửa dưới','vac','AC0','AC6')]:[]),o('dc','Vo, một chiều ra','vdc',hi,lo),o('ac','Vo, phần gợn','vac',hi,lo),...(g===3?[o('dc2','Vo₂, một chiều','vdc','R404.2','R404.1'),o('ac2','Vo₂, phần gợn','vac','R404.2','R404.1')]:[])],
  scope:g===2?{ch1:null,ch2:['CH2 · Vo',hi,lo]}:g===3?{ch1:['CH1 · Vo₁',hi,lo],ch2:['CH2 · Vo₂','R404.2','R404.1']}:{ch1:['CH1 · Vi',u,z],ch2:['CH2 · Vo',hi,lo]},
  note:[...(c===100?['Trên kit tụ 100 µF gần nhất là C1210 ở khối 12, nên cần hai dây dài.']:[]),...(g===2?['Vi và Vo của cầu có hai mốc khác nhau. Hai kẹp mass của máy hiện sóng nối chung nên chỉ đặt một kênh mỗi lượt.']:[]),...(g===0&&c?['Kiểm tra sọc âm trên thân tụ trước khi bật nguồn.']:[])]}
})

/* ---------- Bài 11: transistor ---------- */
const A='SW0c',B='SW1c',V='V12',G='G12',two=(a,b)=>({name:'A = '+a+' · B = '+b,sw:[a,b]}),AB=[two(0,0),two(0,1),two(1,0),two(1,1)]
const state=(vbe,vce,ib)=>Math.abs(ib)<1e-7||vbe<.45?'Ngắt':vce<.35?'Bão hòa':'Tích cực'
const VRS=[0,20,40,80,160,200]
const sat=(r,name)=>({title:'Bão hòa BJT · '+name,plug:['Q1201'],knobs:{VR1503:0},show:['VR1503'],cases:VRS.map(v=>({name:v+' kΩ',knob:{VR1503:v*1000}})),
 steps:[['V5','VR1503.2','+5V vào con chạy của biến trở 200 kΩ ở khối 15.'],['VR1503.1','VR1503.2','Nối chung chân 1 với con chạy.'],['VR1503.3',r+'.1','Chân 3 qua điện trở nối tiếp '+name+'.'],[r+'.2','Q1201.B','Vào cực B.'],[V,'R1207.1','+5V vào điện trở collector 330 Ω.'],['R1207.2','Q1201.C','Vào cực C.'],['Q1201.E',G,'E về GND.']],
 meas:[['vbe','VBE','vdc','Q1201.B','Q1201.E','V'],['vce','VCE','vdc','Q1201.C','Q1201.E','V'],['ib','IB','adc','Q1201.B','vào','µA'],['ic','IC','adc','Q1201.C','vào','mA']],
 extra:(f,p)=>({q:p.state('Q1201')}),note:['Núm hiển thị điện trở giữa chân 2 và chân 3, đúng bằng VR trong bảng.']})
book[11][0]=sat('R906','470 Ω');book[11][1]=sat('R1209','1 kΩ')
const RBS=[['R1203','50 kΩ (trên kit 47 kΩ)'],['R1204','100 kΩ'],['R1206','1 MΩ'],['R701','1,5 MΩ']]
book[11][11]={title:'Một điện trở RB',plug:['Q1201'],beta:300,cases:RBS.map(([k,l])=>({name:l,rb:k})),
 steps:c=>[[V,c.rb+'.1','+5V vào điện trở base.'],[c.rb+'.2','Q1201.B','Vào cực B.'],[V,'R1207.1','+5V vào điện trở collector 330 Ω.'],['R1207.2','Q1201.C','Vào cực C.'],['Q1201.E',G,'E về GND.']],
 meas:[['vce','VCE','vdc','Q1201.C','Q1201.E','V'],['ib','IB','adc','Q1201.B','vào',c=>c.rb==='R1203'?'mA':'µA'],['ic','IC','adc','Q1201.C','vào','mA']],
 extra:(f,p)=>({q:p.state('Q1201').replace('Tích cực','Khuếch đại')}),note:['Kit không có sẵn 50 kΩ. R1203 47 kΩ là giá trị gần nhất, hoặc chỉnh biến trở 200 kΩ về 50 kΩ.','β trong mô phỏng là 300 như bài học. Transistor thật mỗi con một khác.']}
book[11][2]={title:'Cổng NOT, một transistor',plug:['Q1201','LED1201'],show:['sw'],cases:[{name:'A = 0 V',sw:[0,0]},{name:'A = 5 V',sw:[1,0]}],
 steps:[[A,'R1208.1','Công tắc SW0 làm ngõ vào A.'],['R1208.2','Q1201.B','Qua 10 kΩ vào cực B.'],[V,'R1207.1','+5V vào điện trở 330 Ω.'],['R1207.2','LED1201.A','Ngõ ra tới LED.'],['LED1201.A','Q1201.C','LED mắc song song với transistor.'],['LED1201.K',G,'K của LED về GND.'],['Q1201.E',G,'E về GND.']],
 meas:[['va','VA','vdc',A,G,'V'],['vbe','VBE','vdc','Q1201.B','Q1201.E','V'],['vce','VCE','vdc','Q1201.C','Q1201.E','V'],['ib','IB','adc','Q1201.B','vào','µA'],['ic','IC','adc','Q1201.C','vào','mA']],
 extra:(f,p)=>({q:p.state('Q1201'),led:p.led('LED1201')})}
const gate=(title,series,inv)=>{
 const s=[[A,'R1208.1','SW0 là ngõ vào A.'],['R1208.2','Q1201.B','Qua 10 kΩ vào B của transistor thứ nhất.'],[B,'R1202.1','SW1 là ngõ vào B.'],['R1202.2','Q1202.B','Qua 10 kΩ vào B của transistor thứ hai.'],[V,'R1207.1','+5V vào điện trở collector 330 Ω.']]
 if(inv)s.push(['R1207.2','Q1201.C','Nút Y, chưa đảo.']);else s.push(['R1207.2','LED1201.A','Nút Y tới LED.'],['LED1201.A','Q1201.C','Nút Y tới C của transistor thứ nhất.'],['LED1201.K',G,'K của LED về GND.'])
 if(series)s.push(['Q1201.E','Q1202.C','Hai transistor nối tiếp.'],['Q1202.E',G,'E của transistor dưới về GND.']);else s.push(['Q1201.C','Q1202.C','Hai transistor song song.'],['Q1201.E','G12a','E về GND.'],['Q1202.E',G,'E về GND.'])
 if(inv)s.push(['Q1201.C','R1213.1','Y sang tầng đảo qua 10 kΩ.'],['R1213.2','Q1203.B','Vào cực B của transistor thứ ba.'],['V10','R1417.1','Điện trở 330 Ω thứ hai nằm ở khối 14.'],['R1417.2','LED1202.A','Ngõ ra tới LED.'],['LED1202.A','Q1203.C','Ngõ ra tại C của transistor thứ ba.'],['LED1202.K','G10c','K của LED về GND.'],['Q1203.E','G12c','E về GND.'])
 const led=inv?'LED1202':'LED1201'
 return {title,plug:['Q1201','Q1202',...(inv?['Q1203']:[]),led],show:['sw'],cases:AB,steps:s,
  meas:[['va','VA','vdc',A,G,'V'],['vb','VB','vdc',B,G,'V'],...[1,2].flatMap(j=>[['be'+j,'VBE'+j,'vdc','Q120'+j+'.B','Q120'+j+'.E','V'],['ce'+j,'VCE'+j,'vdc','Q120'+j+'.C','Q120'+j+'.E','V']])],
  extra:(f,p)=>({q1:p.state('Q1201')==='Ngắt'?'Ngắt':'Dẫn',q2:p.state('Q1202')==='Ngắt'?'Ngắt':'Dẫn',led:p.led(led)}),note:inv?['Tầng đảo dùng transistor Q1203 của mạch đa hài và điện trở 330 Ω R1417 ở khối 14.']:[]}
}
book[11][4]=gate('Cổng NAND, hai transistor nối tiếp',1,0);book[11][5]=gate('Cổng NOR, hai transistor song song',0,0);book[11][6]=gate('Cổng OR, thêm tầng đảo',0,1);book[11][7]=gate('Cổng AND, thêm tầng đảo',1,1)
const TL=[null,...['G','V'].flatMap(r=>[['R709','2 kΩ'],['R706','1 kΩ'],['R906','0,5 kΩ (470 Ω)']].map(x=>[r,...x]))]
book[11][3]={title:'NOT TTL ráp từ linh kiện rời',plug:['Q1201','Q1202','Q1203','Q1204'],show:['gen'],gen:{f:1000,vp:2.5,dc:2.5},cases:TL.map(x=>x?{name:'Tải → '+(x[0]==='G'?'GND':'VCC')+' · '+x[2],rl:x,genOff:1}:{name:'Sin 1 kHz'}),
 steps:c=>[[V,'R1201.1','+5V vào R1, 4,7 kΩ (sơ đồ ghi 4 kΩ).'],['R1201.2','Q1201.B','R1 vào B của Q1.'],['Q1201.C','Q1202.B','C của Q1 vào B của Q2.'],[V,'R705.1','+5V vào R2, 1,5 kΩ (sơ đồ ghi 1,6 kΩ).'],['R705.2','Q1202.C','R2 vào C của Q2.'],['Q1202.C','Q1203.B','Nhánh kéo lên.'],['Q1202.E','R1209.1','E của Q2 xuống R3, 1 kΩ.'],['R1209.2',G,'R3 về GND.'],['Q1202.E','Q1204.B','Nhánh kéo xuống.'],['V10','R909.1','+5V vào R4, 100 Ω (sơ đồ ghi 130 Ω).'],['R909.2','Q1203.C','R4 vào C của Q3.'],['Q1203.E','D1201.A','E của Q3 qua diode.'],['D1201.K','Q1204.C','Ngõ ra Y.'],['Q1204.E','G12c','E của Q4 về GND.'],
  ...(c.rl?[['Q1201.E','G12a','Giữ ngõ vào A ở 0 V.'],['Q1204.C',c.rl[1]+'.1','Tải nối vào ngõ ra.'],[c.rl[1]+'.2',c.rl[0]==='G'?'G8':'V12','Đầu kia của tải về '+(c.rl[0]==='G'?'GND':'+5V')+'.']]:[['GEN.S','Q1201.E','Máy phát sin 1 kHz, 5 Vpp, lệch +2,5 V vào ngõ vào A.'],['GEN.G','G12c','Mass của máy phát về GND.']])],
 meas:c=>c.rl?[['out','VOUT','vdc','Q1204.C',G,'V']]:[],
 scope:{when:c=>!c.rl,ch1:['CH1 · A','Q1201.E','G12a'],ch2:['CH2 · VOUT','Q1204.C','G12c'],
  rec:({a,b})=>{
   // Lấy ở sườn A đang tăng: 10% và 90% quãng đổi của ngõ ra.
   const hi=Math.max(...b),lo=Math.min(...b),n=a.length,k0=a.indexOf(Math.min(...a));let vil,vih
   for(let i=0;i<n;i++){const j=(k0+i)%n;if(vil===undefined&&b[j]<hi-.1*(hi-lo))vil=a[j];if(b[j]<lo+.1*(hi-lo)){vih=a[j];break}}
   return [['voh','Mức cao VOH',hi,'V'],['vol','Mức thấp VOL',lo,'V'],['vil','VIL, lúc Vo giảm 10%',vil,'V'],['vih','VIH, lúc Vo xuống gần đáy',vih,'V']]
  }},note:['Kit không có đúng 4 kΩ, 1,6 kΩ và 130 Ω. Mạch dùng trị số gần nhất nên số đo lệch đôi chút so với bài mẫu.']}
const osc=(c1,c2,uF,T)=>({title:'Đa hài tự dao động · '+uF+' µF',plug:['Q1203','Q1204'],free:T,cases:[{name:'A và Vo₂'},{name:'B và Vo₁'}],
 steps:[['V10','R1211.1','+5V vào điện trở collector 1 kΩ bên trái.'],['R1211.2','Q1203.C','Vào C của Q1203, đây là Vo₁.'],['R1211.1','R1214.1','+5V sang điện trở base 10 kΩ.'],['R1214.2','Q1203.B','Vào B của Q1203, đây là nút A.'],['R1214.1','R1215.1','+5V sang điện trở base bên phải.'],['R1215.2','Q1204.B','Vào B của Q1204, đây là nút B.'],['R1215.1','R1217.1','+5V sang điện trở collector bên phải.'],['R1217.2','Q1204.C','Vào C của Q1204, đây là Vo₂.'],['Q1203.C',c1+'.+','Cực + của tụ thứ nhất ở Vo₁.'],[c1+'.−','Q1204.B','Cực − vào B của transistor bên kia.'],['Q1204.C',c2+'.+','Cực + của tụ thứ hai ở Vo₂.'],[c2+'.−','Q1203.B','Cực − vào B của transistor bên kia.'],['Q1203.E','G12','E về GND.'],['Q1204.E','G12c','E về GND.']],
 meas:[],scope:{ch1:c=>c.i?['CH1 · B','Q1204.B','G12c']:['CH1 · A','Q1203.B','G12'],ch2:c=>c.i?['CH2 · Vo₁','Q1203.C','G12']:['CH2 · Vo₂','Q1204.C','G12c'],
  rec:({a,b,T,i,scale})=>{const p=i?'b':'a';return [[p+'t','Time/div',scale.time,'ms'],[p+'n','Số ô mỗi chu kỳ',T*1000/scale.time,''],[p+'hi','Vo mức cao',Math.max(...b),'V'],[p+'lo','Vo mức thấp',Math.min(...b),'V'],[p+'top','Đỉnh ở B',Math.max(...a),'V'],[p+'bot','Đáy ở B',Math.min(...a),'V']]}},
 note:['Nối thêm Vo₁ sang LD0, Vo₂ sang LD1 (khối IC số) để thấy hai đèn thay nhau sáng. Khi đó mức cao đo được sẽ thấp hơn.','Hình 11-14 không ghi trị số nguồn, mẫu dùng +5V.']})
book[11][8]=osc('C1210','C1211',100,1.4);book[11][9]=osc('C1511','C1512',1,.014)
const relay=(from)=>[[from,'Q16.B','Vào cực B của Q16 trên module relay.'],['Q16.E','G10b','E về GND.'],['Q16.C','RL.2','C kéo một đầu cuộn dây.'],['RL.1','P10b','Đầu kia của cuộn dây lên +12V.'],['D7.A','Q16.C','D7 mắc ngược song song cuộn dây, A ở C của transistor.'],['D7.K','RL.1','K lên +12V.']]
book[11][10]={title:'Đèn tự bật khi trời tối',plug:['Q1201','Q16'],show:['VR1201','light'],knobs:{VR1201:5000},ldr:[700,33000],cases:[{name:'Chiếu sáng',dark:0},{name:'Che tối',dark:1}],
 steps:[['P12','R1201.1','+12V vào R1, 4,7 kΩ.'],['R1201.2','VR1201.2','Vào con chạy của biến trở.'],['VR1201.1','VR1201.2','Nối chung chân 1 với con chạy.'],['VR1201.3','C1201.+','Nút X, có tụ C10 = 10 µF.'],['C1201.+','Q1201.B','Nút X vào B của T1.'],['C1201.+','CDS1201.1','Nút X tới quang trở.'],['CDS1201.2','G12a','Đầu kia của quang trở về GND.'],['C1201.−','G12a','Cực − của tụ về GND.'],['P12','R905.1','+12V vào R2, 2,2 kΩ ở khối 9.'],['R905.2','Q1201.C','Vào C của T1.'],['Q1201.E','R1210.1','E của T1 xuống R3, 1,2 kΩ.'],['R1210.2',G,'R3 về GND.'],...relay('R1210.1')],
 meas:[['qt','R quang trở','ohm','CDS1201.1','CDS1201.2','kΩ','CDS1201.1']],recExtra:p=>({vr:[p.knob('VR1201')/1000,'kΩ']}),d:p=>({pot:p.knob('VR1201')/1000}),
 note:['Tiếp điểm relay trên kit nối sẵn ra đầu J-DEN. Đèn chỉ dùng thấp áp cách ly, không đấu điện lưới.','Đo quang trở khi tắt nguồn và đã mở dây của nó ra khỏi mạch.']}

/* ---------- Bài 12: ổn áp ---------- */
const vi=a=>a.map(v=>({name:v+' V',vdc:Math.abs(v)}))
const pair=(id,o,values,atLoad)=>{
 const mk=(load)=>({...o,cases:load?loads.map(c=>({...c,vdc:atLoad})):vi(values),steps:c=>o.wire(c.load||'R1308'),
  meas:c=>o.measure(c.load||'R1308',!!c.load),title:o.title+(load?' · đổi tải':' · đổi Vi'),show:['vdc',...(o.show||[])]})
 book[12][id]=mk(false);book[12][id+1]=mk(true)
}
const out=(L,VI,VO,more=[])=>[['vi','Vi','vdc',VI,'G13','V'],['vo','Vo','vdc',VO,'G13b','V'],...more,['il','IL','adc',L+'.2','ra','mA']],toLoad=(from,L)=>[[from,L+'.1','Ngõ ra tới điện trở tải.'],[L+'.2','G13b','Đầu kia của tải về GND.']]
pair(0,{title:'Ổn áp Zener',wire:L=>[['VP13','R301.1','+Vdc vào điện trở hạn dòng 1 kΩ.'],['R301.2',L+'.1','Ngõ ra tới điện trở tải.'],[L+'.1','DZ1301.K','K của Zener về phía ngõ ra.'],['DZ1301.A','G13','A về GND.'],[L+'.2','G13b','Đầu kia của tải về GND.']],
 measure:L=>out(L,'VP13',L+'.1',[['iz','IZ','adc','DZ1301.K','vào','mA']])},[3,4,5,6,7,8,9,10,11,12,13],9)
pair(2,{title:'Zener và transistor nối tiếp',plug:['Q1301'],beta:120,wire:L=>[['VP13','R301.1','+Vdc vào điện trở 1 kΩ.'],['R301.2','Q1301.B','Vào B của transistor.'],['Q1301.B','DZ1301.K','Zener giữ điện áp B.'],['DZ1301.A','G13','A của Zener về GND.'],['VP13','Q1301.C','+Vdc vào C.'],...toLoad('Q1301.E',L)],
 measure:L=>out(L,'VP13','Q1301.E',[['iz','IZ','adc','DZ1301.K','vào','mA']])},[2,4,6,8,10,12],7)
const Z47='Trên kit chỉ có Zener 4,7 V, trong khi mẫu của bài dùng 3 V. Khi ghi, phiếu sẽ hỏi để đổi V_Z thành 4,7 V.'
pair(4,{title:'Hai transistor hồi tiếp',plug:['Q1301','Q1302'],beta:120,knobs:{VR1301:10000},show:['VR1301'],d:p=>({vz:4.7,pot:p.knob('VR1301')/1000}),wire:L=>[['VP4','R403.1','+Vdc vào R25, 10 kΩ.'],['R403.2','Q1301.E','Nút Z, có E của T12.'],['Q1301.E','DZ1301.K','Zener làm điện áp chuẩn.'],['DZ1301.A','G13','A của Zener về GND.'],['VP13','R911.1','+Vdc vào R38, 4,7 kΩ ở khối 10.'],['R911.2','Q1302.B','Vào B của T14.'],['Q1302.B','Q1301.C','C của T12 điều khiển B của T14.'],['VP13','Q1302.C','+Vdc vào C của T14.'],['Q1302.E','R1307.1','Ngõ ra vào R42, 2,2 kΩ.'],['R1307.2','VR1301.1','R42 sang biến trở.'],['VR1301.1','VR1301.2','Nối chung chân 1 với con chạy.'],['VR1301.1','Q1301.B','Điện áp hồi tiếp vào B của T12.'],['VR1301.3','G13b','Chân 3 về GND.'],...toLoad('R1307.1',L)],
 measure:L=>out(L,'VP13','R1307.1',[['vvr','V trên VR1','vdc','VR1301.2','G13b','V'],['iz','IZ','adc','DZ1301.K','vào','mA']]),note:[Z47]},[5,6,7,8,9,10,11,12],8)
pair(6,{title:'Transistor mắc song song tải',plug:['Q1301'],beta:120,d:(p,c)=>({vz:4.7,...(c.load?{onset:7}:{})}),wire:L=>[['VP13','R1301.1','+Vdc vào R68, 220 Ω 1 W.'],['R1301.2','Q1301.C','Ngõ ra tại C của transistor.'],['Q1301.C','DZ1301.K','K của Zener ở ngõ ra.'],['DZ1301.A','Q1301.B','A của Zener vào B.'],['Q1301.B','R403.1','B qua R25, 10 kΩ.'],['R403.2','G4','R25 về GND.'],['Q1301.E','G13b','E về GND.'],...toLoad('R1301.2',L)],
 measure:L=>out(L,'VP13','R1301.2',[['iz','IZ','adc','DZ1301.K','vào','mA']]),note:[Z47]},[5,6,7,8,9,10,11,12],8)
pair(8,{title:'IC 7805',plug:['IC1301'],wire:L=>[['VP13','C1301.+','+Vdc tới tụ .1 ngõ vào.'],['C1301.−','G13','Tụ về GND.'],['C1301.+','IC1301.VI','Vào chân VI. Chân GND của đế đã nối sẵn với GND.'],['IC1301.VO','C1302.+','Tụ .1 ngõ ra.'],['C1302.−','G13','Tụ về GND.'],...toLoad('IC1301.VO',L)],measure:(L,full)=>out(L,'VP13','IC1301.VO').filter(m=>full||m[0]!=='il')},[2,3,4,5,6,7,8,9],8)
pair(10,{title:'IC 7905',plug:['IC1302'],wire:L=>[['VN13','IC1302.VI','−Vdc vào chân VI.'],['IC1302.VI','C1303.−','Nguồn âm nên cực − của tụ ở phía VI.'],['C1303.+','G13','Cực + của tụ về GND.'],['IC1302.VO','C1304.−','Tụ .1 ngõ ra, cực − ở VO.'],['C1304.+','G13b','Cực + về GND.'],...toLoad('IC1302.VO',L)],measure:L=>out(L,'VN13','IC1302.VO').map(m=>m[0]==='il'?[...m.slice(0,4),'vào',m[5]]:m)},[-2,-3,-4,-5,-6,-7,-8,-9],8)
const lm=load=>[['AC12','D401.~1','12~ vào cầu. Chốt 12~ ở khối 3 của kit trong ảnh bị thiếu nên lấy ở khối 6. Kit của bạn còn chốt này ở khối 3 thì dùng ngay.'],['AC0','D401.~2','0~ vào chân ~ còn lại. Hai dây này đổi chỗ cho nhau được.'],['D401.−','G13','Cực − của cầu là mass của mạch.'],['D401.+','C401.+','Đường + sau cầu tới tụ lọc 1000 µF.'],['C401.−','D401.−','Cực − của tụ về cực − của cầu.'],['C401.+','C1301.+','Đường + sang tụ .1 ở ngõ vào.'],['C1301.−','G13','Đầu còn lại của tụ .1 về GND.'],['C1301.+','IC1303.VI','Cấp nguồn cho chân VI của LM317.'],['IC1303.VO','R1302.2','R1302 đóng vai R67, đầu thứ nhất ở VO.'],['R1302.1','IC1303.ADJ','Đầu thứ hai của R67 ở ADJ.'],['IC1303.ADJ','R1309.1','R1309 đóng vai R68, nối từ ADJ.'],['R1309.2','VR1301.2','Đầu còn lại của R68 vào chân 2, con chạy của biến trở, đúng Hình 12-12.'],['VR1301.2','VR1301.1','Dây nối tắt từ chân 2 sang chân 1 như trên hình.'],['VR1301.3','G13b','Chân 3 của biến trở về GND.'],['IC1303.VO','C1304.+','Tụ .1 ở ngõ ra, cực + ở VO.'],['C1304.−','G13b','Đầu còn lại của tụ về GND.'],['IC1303.VO',load+'.1','VO tới điện trở tải.'],[load+'.2','G13b','Đầu còn lại của tải về GND.']]
const adj={plug:['IC1303'],show:['VR1301'],check:'317',plot:[['VI','IC1303.VI'],['VO','IC1303.VO']],goal:p=>1.25*(1+(220+p.knob('VR1301'))/220),
 measure:L=>[['vi','Vi, trên tụ lọc','vdc','C401.+','G13','V'],['vo','Vo','vdc','IC1303.VO','G13b','V'],['ref','VO tới ADJ, chuẩn 1,25 V','vdc','IC1303.VO','IC1303.ADJ','V'],['il','IL','adc',L+'.2','ra','mA']],
 note:['Chốt 12~ ở khối 3 của kit trong ảnh chỉ còn lỗ hàn. Bài nối mẫu lấy 12~ ở khối 6.','Biến trở trên kit là 10 kΩ. Quá khoảng 2 kΩ thì VO không tăng thêm vì đã chạm giới hạn của nguồn vào.','0~ không phải là mass. Chạm 0~ vào GND sẽ chập một diode của cầu.'],
 map:[['Cầu diode B2','D401, khối 4'],['C601 1000 µF','C401 hoặc C402, khối 4'],['Tụ 104','C1301 và C1304, khối 13'],['LM317','Đế IC1303, khối 13'],['R67, R68 220 Ω','R1302, R1309'],['VR1 2 kΩ','VR1301, trên kit là 10 kΩ'],['Tải 10 k, 4,7 k, 1 k, 100 Ω','R1308, R1306, R1305, R1601']]}
book[12][12]={...adj,title:'LM317 · xoay biến trở',knobs:{VR1301:0},cases:[{name:'VR nhỏ nhất',knob:{VR1301:0}},{name:'VR lớn nhất của sơ đồ, 2 kΩ',knob:{VR1301:2000}}],steps:()=>lm('R1305'),meas:()=>adj.measure('R1305').filter(m=>m[0]!=='il')}
book[12][13]={...adj,title:'LM317 · đổi tải',knobs:{VR1301:440},cases:loads.map(c=>({...c})),steps:c=>lm(c.load),meas:c=>adj.measure(c.load),d:p=>({set:p.knob('VR1301')})}

/* ---------- Bài 13: op-amp ---------- */
const U='IC1402',opNote='Trên kit, op-amp đã được cấp sẵn ±12V bên trong. V+ là ngõ vào không đảo, V− là ngõ vào đảo, không phải chân nguồn.'
Object.assign(book[13],{
 0:{title:'Đo offset',cases:[{name:'Hai ngõ vào về GND'}],steps:[[U+'.V+','G14','Ngõ vào không đảo về GND.'],[U+'.V−','G14','Ngõ vào đảo về GND.']],meas:[['vo','Vo offset','vdc',U+'.Vo','G14','V']],note:[opNote]},
 1:{title:'So sánh vòng hở',show:['gen'],gen:{f:60,vp:6*Math.SQRT2,dc:0},cases:[{name:'Sin 60 Hz, 6 V hiệu dụng'}],steps:[['GEN.S','R1416.2','Tín hiệu máy phát vào R5, 10 kΩ.'],['R1416.1',U+'.V+','Vào ngõ không đảo.'],[U+'.V−','G14','Ngõ đảo về GND.'],['GEN.G','G14','Mass máy phát về GND.']],
  scope:{ch1:['CH1 · Vi','GEN.S','G14'],ch2:['CH2 · Vo',U+'.Vo','G14'],rec:({a,b,model})=>[['peak','Đỉnh Vi',Math.max(...a),'V'],['lo','Vo bão hòa âm',Math.min(...b),'V'],['hi','Vo bão hòa dương',Math.max(...b),'V'],...['x1','y1','x2','y2'].map(k=>[k,'Điểm '+k+', tính từ mô hình',model[k],null])]},note:[opNote,'Đoạn khuếch đại chỉ rộng khoảng ±50 µV nên không đọc được trên màn. Hai điểm này lấy từ mô hình như trong Tập đo.']},
 2:{title:'Schmitt trigger đảo',show:['gen'],gen:{f:60,vp:3*Math.SQRT2,dc:0},cases:[{name:'Sin 60 Hz, 3 V hiệu dụng'}],steps:[['GEN.S',U+'.V−','Tín hiệu vào ngõ đảo.'],['GEN.G','G14','Mass máy phát về GND.'],[U+'.V+','R1416.1','Ngõ không đảo tới R3, 10 kΩ.'],['R1416.2','G14','R3 về GND.'],[U+'.Vo','R1411.2','Ngõ ra tới R4, 100 kΩ.'],['R1411.1',U+'.V+','R4 hồi tiếp dương về ngõ không đảo.']],
  scope:{ch1:['CH1 · Vi','GEN.S','G14'],ch2:['CH2 · Vo',U+'.Vo','G14'],rec:({a,b})=>{let up=0,down=0;b.forEach((v,i)=>{const o=b.at(i-1);if(o>0&&v<0)up=a.at(i-1);if(o<0&&v>0)down=a.at(i-1)});return [['peak','Đỉnh Vi',Math.max(...a),'V'],['up','UTP, lúc Vo xuống',up,'V'],['down','LTP, lúc Vo lên',down,'V'],['hi','Vo cao',Math.max(...b),'V'],['lo','Vo thấp',Math.min(...b),'V']]}},note:[opNote]},
 3:{title:'Đèn tự bật dùng op-amp',plug:['Q16'],show:['VR1402','light'],knobs:{VR1402:3000},ldr:[250,10000],cases:[{name:'Có sáng',dark:0},{name:'Che tối',dark:1}],
  steps:[['P14','R1401.1','+12V vào R1, 4,7 kΩ.'],['R1401.2','CDS1401.2','R1 nối tiếp quang trở.'],['CDS1401.1','G14a','Quang trở về GND.'],['R1401.2',U+'.V+','Điểm giữa vào ngõ không đảo.'],['P14','R1403.1','+12V vào R2, 4,7 kΩ.'],['R1403.2','VR1402.2','Vào con chạy của biến trở.'],['VR1402.1','VR1402.2','Nối chung chân 1 với con chạy.'],['VR1402.3','R1410.1','Chân 3 sang R3, 1,2 kΩ.'],['R1410.2','G14','R3 về GND.'],['R1410.1',U+'.V−','Điện áp so sánh vào ngõ đảo.'],[U+'.Vo','R1616.1','Ngõ ra qua RB, 4,7 kΩ ở khối 16.'],['R1616.2','D1602.A','Diode D1 chặn mức âm.'],...relay('D1602.K')],
  meas:[['vp','V+','vdc',U+'.V+','G14','V'],['vn','V−','vdc',U+'.V−','G14','V']],d:p=>({pot:p.knob('VR1402')/1000}),note:[opNote,'Giáo trình dùng TL082 nguồn đơn 12 V. Kit có LM741 nguồn đôi nên có thêm D1 chặn áp âm vào transistor.']}
})

/* ---------- Bài IC số ---------- */
const L5='GND và nguồn +5V của các IC số đã nối sẵn trên bo.',GD='G14a'
const io=(ic,n,title)=>({title,show:['sw'],cases:n===1?[{name:'A = 0',sw:[0,0]},{name:'A = 1',sw:[1,0]}]:AB,steps:[['SW0d',ic+'.A0','SW0 là ngõ vào A.'],...(n>1?[['SW1d',ic+'.B0','SW1 là ngõ vào B.']]:[]),[ic+'.Y0','LD0','Ngõ ra tới đèn báo LD0.']],
 meas:[['va','VA','vdc',ic+'.A0',GD,'V'],...(n>1?[['vb','VB','vdc',ic+'.B0',GD,'V']]:[]),['vy','VY','vdc',ic+'.Y0',GD,'V']],note:[L5]})
Object.assign(book.IC,{
 0:io('IC103',1,'74LS14 · cổng đảo'),1:io('IC104',2,'74LS32 · cổng OR'),2:io('IC102',2,'7408 · cổng AND'),3:{...io('IC101',2,'Cổng NAND · 7400'),d:()=>({high:3.5}),note:[L5,'Trên kit là 7400 họ TTL nên mức cao khoảng 3,5 V, thấp hơn 74HC00 trong bài mẫu.']},
 4:{title:'NE555 tạo xung',plug:['IC201'],free:75e-5,cases:[{name:'CH1 tụ, CH2 ngõ ra'}],d:()=>({ra:4.7,c:.1}),steps:[[V,'R1201.1','+5V vào RA, 4,7 kΩ.'],['R1201.2','IC201.DIS','RA vào chân xả.'],['IC201.DIS','R907.1','Sang RB, 3 kΩ ở khối 9.'],['R907.2','IC201.THR','RB vào chân THR.'],['IC201.THR','IC201.TRIG','Nối chung THR và TRIG.'],['IC201.TRIG','C1202.+','Tụ định thời .1 µF.'],['C1202.−',G,'Tụ về GND.'],['V10','R1211.1','+5V vào RL, 1 kΩ.'],['R1211.2','IC201.OUT','RL vào ngõ ra.'],['IC201.RST','V10','RST giữ ở +5V.']],
  scope:{ch1:['CH1 · Tụ','IC201.TRIG','G12c'],ch2:['CH2 · OUT','IC201.OUT','G12c'],rec:({a,b,T})=>{const th=b.filter(v=>v>2.5).length/b.length*T;return [['th','Thời gian cao',th*1000,'ms'],['tl','Thời gian thấp',(T-th)*1000,'ms'],['hi','Đỉnh OUT',Math.max(...b),'V'],['lo','Đáy OUT',Math.min(...b),'V'],['top','Đỉnh tụ',Math.max(...a),'V'],['bot','Đáy tụ',Math.min(...a),'V']]}},
  note:['Nguồn +5V, GND và tụ ở chân 5 của IC555 đã đi sẵn trên bo.','Kit có 4,7 kΩ và 0,1 µF thay cho 5 kΩ và 0,15 µF trong bài mẫu. Khi ghi, phiếu sẽ hỏi để đổi hai trị số này.']},
 ...Object.fromEntries([[5,10],[6,6]].map(([id,mod])=>[id,{title:'74LS90 đếm '+mod,plug:['IC106'],show:['pulse',...(mod===10?['sw']:[])],mod,cases:Array.from({length:mod+1},(_,i)=>({name:'Xung '+i,pulses:i})),
  steps:[['MONO','IC106.CP0','Nút MONO cấp từng xung vào CP0.'],['IC106.Q0','IC106.CP1','Q0 nối sang CP1 để đếm tiếp phần chia 5.'],...(mod===10?[['SW0d','IC106.R01','SW0 làm nút xóa về 0.'],['IC106.R01','IC106.R02','Hai chân xóa nối chung.']]:[['IC106.Q1','IC106.R01','Q1 về chân xóa thứ nhất.'],['IC106.Q2','IC106.R02','Q2 về chân xóa thứ hai.']]),['IC106.R91','IC106.R92','Hai chân đặt 9 nối chung.'],['IC106.R92','G11','Giữ hai chân đặt 9 ở mức thấp.'],['IC106.Q3','LD3','Bit cao nhất ra đèn LD3.'],['IC106.Q2','LD2','Q2 ra LD2.'],['IC106.Q1','LD1','Q1 ra LD1.'],['IC106.Q0','LD0','Bit thấp nhất ra LD0.']],
  meas:['qa','qb','qc','qd'].map((k,i)=>[k,'Q'+i+' ('+'ABCD'[i]+')','vdc','IC106.Q'+i,GD,'V']),note:[L5,'Bộ đếm nhận cạnh xuống, nên số tăng khi thả nút MONO.',...(mod===10?['SW0 phải ở mức thấp thì bộ đếm mới chạy. Gạt lên rồi xuống để về 0.']:[])]}]))
})
/* ---------- Ôn thi: 10 đề ----------
   start là núm ở lượt đầu theo số tính, tuned là núm sau khi đã chỉnh trên mô phỏng. */
const T10=book.thi,avg=w=>w.reduce((a,x)=>a+x,0)/w.length,span=w=>Math.max(...w)-Math.min(...w)
const vn=(x,p=2)=>Number.isFinite(x)?String(Number(x.toFixed(p))).replace('.',','):'—'
const rise=w=>{const m=(Math.max(...w)+Math.min(...w))/2;return w.findIndex((v,i)=>v>=m&&w.at(i-1)<m)}
const phase=w=>{let x=0,y=0;w.forEach((v,i)=>{const t=2*Math.PI*i/w.length;x+=v*Math.sin(t);y+=v*Math.cos(t)});return Math.atan2(y,x)}
const turns=(a,b)=>[{name:'Lần đầu',start:a},{name:'Sau chỉnh',tuned:b}]
const VRN='Núm hiển thị điện trở giữa chân 2 và chân 3, đúng bằng phần biến trở tham gia vào mạch.'
T10[0]={title:'Chỉnh lưu bán kỳ, r = 20%',pair:1,show:['VR901'],knobs:{VR901:290},cases:turns({VR901:290},{VR901:187}),
 steps:[['AC6b','D102.A','6~ vào A của D102.'],['D102.K','C403.+','K có vạch, ra cực + của tụ 47 µF. Đây là Vo.'],['C403.−','AC0b','Cực − của tụ về 0~.'],['C403.+','R1207.1','Vo vào điện trở 330 Ω ở khối 12.'],['R1207.2','VR901.2','Nối tiếp với biến trở 1 kΩ ở khối 10, vào con chạy.'],['VR901.1','VR901.2','Nối chung chân 1 với con chạy.'],['VR901.3','AC0b','Chân 3 về 0~. RL là 330 Ω cộng phần biến trở.']],
 meas:[['dc','Vo, một chiều','vdc','C403.+','C403.−','V'],['ac','Vo, phần gợn RMS','vac','C403.+','C403.−','V']],
 scope:{ch1:['CH1 · Vi','AC6b','AC0b'],ch2:['CH2 · Vo','C403.+','C403.−'],rec:({a,b,T})=>{const m=avg(b);return [['ip','Vi đỉnh đến đáy',span(a),'V'],['pp','Gợn Vo đỉnh đến đáy',span(b),'V'],['T','Chu kỳ',T*1000,'ms'],['ac','Gợn RMS, máy tính từ sóng',Math.sqrt(avg(b.map(v=>(v-m)**2))),'V']]}},
 d:p=>({r:330+p.knob('VR901'),c:47}),
 tell:p=>{const o=p.read('C403.+','C403.−'),r=o.ac/o.v,R=330+p.knob('VR901');return ['RL = 330 + '+vn(p.knob('VR901'),0)+' = <b>'+vn(R,0)+' Ω</b>. Độ gợn r = '+mlDo(vn(o.ac,3))+' / '+mlDo(vn(o.v,3))+' = <b>'+vn(100*r,1)+' %</b>.',Math.abs(r-.2)>.004?'Lần thử kế tiếp: RL mới = '+vn(R,0)+' × '+mlDo(vn(100*r,1))+' / 20 ≈ <b>'+vn(R*r/.2,0)+' Ω</b>.':'Đã đạt 20%.']},
 map:[['D 1N4007','D102, khối 4'],['C 47 µF','C403, khối 4'],['RL','R1207 330 Ω nối tiếp VR901 1 kΩ']],
 note:['Công thức cho RL khoảng 614 Ω. Lắp đúng số đó thì r đo được thấp hơn 20% vì công thức coi tụ xả suốt cả chu kỳ. Giảm RL cho tới khi r = 20%, rồi ghi RL vào phần hiệu chỉnh.',VRN,'Tụ hóa thật có thể lệch tới 20% nên RL trên máy thật sẽ khác số mô phỏng.']}
const lmThi=()=>lm('R1305').map(([a,b,t])=>[a,b,t.replaceAll('R67','R1').replaceAll('R68','R2')])
const reg=(vo,first,done)=>({...adj,title:'Ổn áp '+vo+' V dùng LM317',pair:1,alias:[['R67','R1'],['R68','R2']],knobs:{VR1301:first},cases:turns({VR1301:first},{VR1301:done}),steps:lmThi,
 meas:[['vi','Vi, trên tụ lọc','vdc','C401.+','G13','V'],['vadj','Chân ADJ','vdc','IC1303.ADJ','G13b','V'],['dc','Vo','vdc','IC1303.VO','G13b','V']],
 scope:{modes:1,tip:'Gợn rất nhỏ so với mức một chiều. Gạt CH1 và CH2 sang AC, rồi hạ VOLT/DIV hoặc bấm Chọn thang giúp.',ch1:['CH1 · Vi sau cầu','C401.+','G13'],ch2:['CH2 · Vo','IC1303.VO','G13b'],rec:({b,T})=>[['pp','Gợn Vo đỉnh đến đáy',span(b)*1000,'mV'],['T','Chu kỳ gợn, nửa chu kỳ lưới',T*500,'ms']]},
 d:p=>({cap:1000,r:220,rs:220,vr:p.knob('VR1301'),rl:1000}),
 tell:p=>{const v=p.read('IC1303.VO','G13b').v;return ['Vo = <b>'+vn(v)+' V</b>, lệch '+vn(Math.abs(v-vo)/vo*100,1)+' % so với '+vo+' V.'+(Math.abs(v-vo)>.05?' '+(v>vo?'Giảm':'Tăng')+' biến trở để về đúng '+vo+' V.':'')]},
 map:[['Cầu diode B2','D401, khối 4'],['C lọc','C401 1000 µF, khối 4'],['Ci, Co 104','C1301 và C1304, khối 13'],['317T','Đế IC1303, khối 13'],['R1 220 Ω','R1302, từ VO tới ADJ'],['R2 220 Ω','R1309, từ ADJ tới biến trở'],['VR','VR1301, trên kit là 10 kΩ'],['RL 1 kΩ','R1305']],
 note:['Số tính: R2 + VR = 220 × ('+vo+' / 1,25 − 1) = '+vn(220*(vo/1.25-1),0)+' Ω, nên VR = '+first+' Ω. Dòng chân ADJ làm Vo nhích lên một chút, vặn lại núm để về đúng '+vo+' V.','Kit có tụ 1000 µF nên phiếu ghi C lọc 1000 µF thay cho 2200 µF.',...adj.note]})
T10[1]=reg(6,616,603);T10[2]=reg(12,1672,1649)
const bjt2=(title,series)=>({title,plug:['Q1201','Q1202'],show:['sw'],cases:AB,
 steps:[[A,'R1201.1','SW0 là ngõ vào A.'],['R1201.2','Q1201.B','RA 4,7 kΩ vào B của Q1.'],[B,'R911.1','SW1 là ngõ vào B. R911 4,7 kΩ nằm ở khối 10.'],['R911.2','Q1202.B','RB 4,7 kΩ vào B của Q2.'],[V,'R1209.1','+5V vào RC, 1 kΩ.'],['R1209.2','Q1201.C','Đầu dưới của RC là ngõ ra Y, nối tới C của Q1.'],
  ...(series?[['Q1201.E','Q1202.C','Hai transistor nối tiếp.'],['Q1202.E',G,'E của Q2 về GND.']]:[['R1209.2','Q1202.C','Y nối tới C của Q2, hai transistor song song.'],['Q1201.E','G12a','E của Q1 về GND.'],['Q1202.E',G,'E của Q2 về GND.']])],
 meas:[['va','Ngõ vào A','vdc',A,G,'V'],['vb','Ngõ vào B','vdc',B,G,'V'],['vo','Vo, ngõ ra Y','vdc','R1209.2',G,'V'],['ce1','VCE1','vdc','Q1201.C','Q1201.E','V'],['ce2','VCE2','vdc','Q1202.C','Q1202.E','V'],['ic1','IC1','adc','Q1201.C','vào','mA'],['ic2','IC2','adc','Q1202.C','vào','mA']],
 d:()=>({rb:4700,rc:1000}),tell:p=>{const v=p.read('R1209.2',G).v;return ['Vo = <b>'+vn(v)+' V</b>, Y = <b>'+(v>=2?1:v<=.8?0:'chưa rõ')+'</b>. Q1: '+p.state('Q1201')+'. Q2: '+p.state('Q1202')+'.']},
 map:[['Q1, Q2','Q1201 và Q1202, C1815 ở khối 12'],['RA, RB 4,7 kΩ','R1201 khối 12, R911 khối 10'],['RC 1 kΩ','R1209, khối 12'],['A, B','SW0, SW1']],
 note:['Muốn có đèn báo thì nối thêm Y sang LD0 ở khối IC số. Đèn lấy dòng qua RC nên mức 1 của Y thấp hơn 5 V. Tháo dây đó trước khi ghi số.','Bài 11 dùng RC 330 Ω, RB 10 kΩ và LED ngay tại Y. Hai cách đều đúng, hỏi thầy cách được dùng khi thi.',...(series?['Khi Q2 ngắt, điểm giữa hai transistor gần như thả nổi nên VCE1, VCE2 lúc đó thay đổi theo que đo.']:['Transistor thật không giống hệt nhau nên lúc A = B = 1, IC1 và IC2 có thể chia không đều.'])]})
T10[3]=bjt2('Cổng NAND dùng BJT',1);T10[4]=bjt2('Cổng NOR dùng BJT',0)
T10[5]={...book[13][3],title:'Đèn tự bật khi trời tối',meas:[['vp','VA, tại V+ của op-amp','vdc',U+'.V+','G14','V'],['vn','Điện áp đặt, tại V−','vdc',U+'.V−','G14','V'],['coil','Áp cuộn dây relay','vdc','RL.1','RL.2','V']],d:p=>({r1:4700,r2:4700,r3:1200,pot:p.knob('VR1402'),bright:250,dark:10000}),
 tell:p=>{const a=p.read(U+'.V+','G14').v,b=p.read(U+'.V−','G14').v;return ['VA = <b>'+vn(a)+' V</b> '+(a>b?'lớn hơn':'nhỏ hơn')+' V− = <b>'+vn(b)+' V</b> nên đèn '+(a>b?'sáng':'tắt')+'.']},
 map:[['R1 4,7 kΩ','R1401, khối 14'],['QT','CDS1401, khối 14'],['R2 4,7 kΩ + VR','R1403 và VR1402'],['R3 1,2 kΩ','R1410'],['TL082','LM741 ở IC1402, đã có sẵn nguồn'],['RB 4,7 kΩ, D1','R1616 và D1602, khối 16'],['T1, D2, relay','Module relay: Q16, D7, RELAY']],
 note:[...book[13][3].note,'Quang trở trên mô hình là 250 Ω khi sáng và 10 kΩ khi tối. Đo quang trở thật trước rồi chỉnh VR để V− nằm giữa hai mức VA.','Tiếp điểm relay trên kit nối sẵn ra đầu J-DEN. Đèn chỉ dùng nguồn thấp áp cách ly.']}
T10[6]={title:'Đa hài, LED chậm rồi 1 kHz',free:[1.1,.001],plug:c=>['Q1203','Q1204',...(c.rl==='slow'?['LED1202','LED1203']:[])],show:c=>c.rl==='slow'?[]:['VR1502','VR1501'],knobs:{VR1502:1600,VR1501:1600},
 cases:[{name:'LED chậm',rl:'slow'},{name:'Đo 1 kHz',rl:'fast',start:{VR1502:1600,VR1501:1600},tuned:{VR1502:1200,VR1501:1200}}],
 steps:c=>c.rl==='slow'?[['V10','R1211.1','+5V vào RC1, 1 kΩ.'],['R1211.2','LED1202.A','RC1 nối tiếp LED thứ nhất.'],['LED1202.K','Q1203.C','K của LED vào C của Q1.'],['R1211.1','R1214.1','+5V sang RB1, 10 kΩ.'],['R1214.2','Q1203.B','Vào B của Q1.'],['R1214.1','R1215.1','+5V sang RB2, 10 kΩ.'],['R1215.2','Q1204.B','Vào B của Q2.'],['R1215.1','R1217.1','+5V sang RC2, 1 kΩ.'],['R1217.2','LED1203.A','RC2 nối tiếp LED thứ hai.'],['LED1203.K','Q1204.C','K của LED vào C của Q2.'],['Q1203.C','C1210.+','Cực + của tụ 100 µF ở C của Q1.'],['C1210.−','Q1204.B','Cực − chéo sang B của Q2.'],['Q1204.C','C1211.+','Cực + của tụ thứ hai ở C của Q2.'],['C1211.−','Q1203.B','Cực − chéo sang B của Q1.'],['Q1203.E','G12','E về GND.'],['Q1204.E','G12c','E về GND.']]
 :[['V10','R1211.1','+5V vào RC1, 1 kΩ.'],['R1211.2','Q1203.C','Vào thẳng C của Q1, bỏ LED khi đo tần số.'],['R1211.1','R1217.1','+5V sang RC2, 1 kΩ.'],['R1217.2','Q1204.C','Vào thẳng C của Q2.'],['V5','R1503.1','+5V ở khối 5 vào điện trở 5,6 kΩ của RB1, khối 15.'],['R1503.2','VR1502.2','Nối tiếp biến trở VR1502, vào con chạy.'],['VR1502.1','VR1502.2','Nối chung chân 1 với con chạy.'],['VR1502.3','Q1203.B','Chân 3 vào B của Q1. RB1 là 5,6 kΩ cộng biến trở.'],['R1503.1','R1504.1','+5V sang điện trở 5,6 kΩ của RB2.'],['R1504.2','VR1501.2','Nối tiếp biến trở VR1501, vào con chạy.'],['VR1501.1','VR1501.2','Nối chung chân 1 với con chạy.'],['VR1501.3','Q1204.B','Chân 3 vào B của Q2.'],['Q1203.C','C1202.+','Tụ 0,1 µF thứ nhất, khối 12.'],['C1202.−','Q1204.B','Chéo sang B của Q2.'],['Q1204.C','C1305.+','Tụ 0,1 µF thứ hai lấy ở khối 13.'],['C1305.−','Q1203.B','Chéo sang B của Q1.'],['Q1203.E','G12','E về GND.'],['Q1204.E','G12c','E về GND.']],
 meas:[],scope:{ch1:['CH1 · C của Q1','Q1203.C','G12'],ch2:['CH2 · C của Q2','Q1204.C','G12c'],rec:({a,b,T})=>{const n=a.length;return [['hi','Mức cao',Math.max(...a),'V'],['lo','Mức thấp',Math.min(...a),'V'],['T','Chu kỳ',T*1000,'ms'],['dt','Lệch hai cạnh lên',((rise(b)-rise(a)+n)%n)/n*T*1000,'ms']]}},
 d:(p,c)=>c.rl==='slow'?{slow:10000,cs:100,rc:1000}:{r:5600+(p.knob('VR1502')+p.knob('VR1501'))/2,c:.1,rc:1000},
 tell:(p,c)=>{if(!p.T||p.mode!=='free')return ['Mạch chưa dao động. Tắt rồi bật lại nguồn, sau đó dò hai tụ nối chéo.'];if(c.rl==='slow')return ['f = 1 / T = 1 / '+mlDo(vn(p.T,3))+' s = <b>'+vn(1/p.T)+' Hz</b>. Hai LED thay nhau sáng.'];const f=1/p.T,R=5600+(p.knob('VR1502')+p.knob('VR1501'))/2;return ['f = 1 / T = 1 / '+mlDo(vn(p.T*1000,3))+' ms = <b>'+vn(f,0)+' Hz</b>, RB trung bình = 5,6 + ('+vn(p.knob('VR1502')/1000,2)+' + '+vn(p.knob('VR1501')/1000,2)+') / 2 = '+vn(R/1000,2)+' kΩ.',Math.abs(f-1000)>15?'Lần thử kế tiếp: RB mới = '+vn(R/1000,2)+' × '+mlDo(vn(f,0))+' / 1000 ≈ <b>'+vn(R*f/1e6,2)+' kΩ</b>, chỉnh hai biến trở bằng nhau.':'Đã đạt khoảng 1 kHz.']},
 map:[['Q1, Q2','Q1203 và Q1204, khối 12'],['RC1, RC2 1 kΩ','R1211 và R1217'],['RB chậm 10 kΩ','R1214 và R1215'],['C chậm 100 µF','C1210 và C1211'],['RB nhanh','5,6 kΩ (R1503, R1504) + VR1502, VR1501'],['C nhanh 0,1 µF','C1202 khối 12, C1305 khối 13']],
 note:['Đề có hai phần. Lắp bản chậm để thấy LED, sau đó tắt nguồn, thay tụ và RB rồi đo 1 kHz.','Công thức f = 1 / (1,386 RC) cho RB khoảng 7,2 kΩ. Ở nguồn 5 V, VBE làm chu kỳ dài hơn công thức nên phải giảm RB.','VR1502 là 10 kΩ, VR1501 là 20 kΩ, nên góc vặn khác nhau dù cùng số ôm.','Bài này mẫu dùng +5V. Nguồn 12V kéo cực B xuống quá mức chịu áp ngược của C1815.']}
const amp=(gain,title,inv)=>{const N=inv?67:77,more=inv?[]:[['R1413.2','R1408.1','Nối tiếp thêm 10 kΩ.']],end=inv?'R1413.2':'R1408.2'
 return {title,pair:1,show:['gen','VR1402'],gen:{f:1000,vp:.5,dc:0},knobs:{VR1402:3000},cases:turns({VR1402:3000},{VR1402:3000}),
 steps:[...(inv?[['GEN.S','R1416.2','Sin 1 kHz, 1 Vpp vào Rin, 10 kΩ.'],['R1416.1',U+'.V−','Rin vào ngõ đảo, chân 2.'],[U+'.V+','G14','Ngõ không đảo, chân 3, về GND.']]:[['GEN.S',U+'.V+','Sin 1 kHz, 1 Vpp vào ngõ không đảo, chân 3.'],['R1416.1',U+'.V−','Rg 10 kΩ vào ngõ đảo, chân 2.'],['R1416.2','G14','Đầu kia của Rg về GND.']]),['GEN.G','G14','Mass máy phát về GND.'],[U+'.Vo','R1414.1','Ngõ ra, chân 6, vào nhánh hồi tiếp Rf: đầu tiên là 47 kΩ.'],['R1414.2','R1413.1','Nối tiếp 20 kΩ.'],...more,[end,'VR1402.2','Vào con chạy của biến trở 10 kΩ.'],['VR1402.1','VR1402.2','Nối chung chân 1 với con chạy.'],['VR1402.3',U+'.V−','Chân 3 về ngõ đảo. Rf là '+N+' kΩ cộng phần biến trở.']],
 meas:[],scope:{ch1:['CH1 · Vi','GEN.S','G14'],ch2:['CH2 · Vo',U+'.Vo','G14'],rec:({a,b,T})=>{let q=(phase(a)-phase(b))/(2*Math.PI);q=((q%1)+1)%1;if(q>.995||q<.005)q=0;return [['ip','Vi đỉnh đến đáy',span(a),'V'],['op','Vo đỉnh đến đáy',span(b),'V'],['T','Chu kỳ',T*1000,'ms'],['dt','Lệch hai đỉnh',q*T*1000,'ms']]}},
 d:p=>({amp:1,f:1000,r:10000,rf:N*1000+p.knob('VR1402')}),
 tell:p=>{const i=p.read('GEN.S','G14').pp,o=p.read(U+'.Vo','G14').pp,R=N+p.knob('VR1402')/1000,k=inv?R*7/(o/i):R*8/(o/i-1);return ['Rf = '+(inv?'47 + 20':'47 + 20 + 10')+' + '+vn(p.knob('VR1402')/1000)+' = <b>'+vn(R)+' kΩ</b>. Vo / Vi = '+mlDo(vn(o))+' / '+mlDo(vn(i))+' = <b>'+vn(o/i)+'</b>, '+(inv?'ngược pha nên Av = −':'cùng pha nên Av = +')+vn(o/i)+'.',...(Math.abs(o/i-Math.abs(gain))>.05?['Lần thử kế tiếp: Rf ≈ <b>'+vn(k,1)+' kΩ</b>.']:[])]},
 map:[[inv?'Rin 10 kΩ':'Rg 10 kΩ','R1416, khối 14'],['Rf '+(N+3)+' kΩ','R1414 47 kΩ + R1413 20 kΩ'+(inv?'':' + R1408 10 kΩ')+' + VR1402'],['741, chân 2, 3, 6','IC1402: V−, V+, Vo'],['Chân 7 và 4','±12V đã nối sẵn bên trong bo']],
 note:[opNote,VRN,'Trên mô phỏng điện trở đúng trị số nên lần đầu đã đạt. Điện trở thật lệch vài phần trăm, khi đó dùng biến trở để chỉnh lại.']}}
T10[7]=amp(-7,'Op-amp đảo, độ lợi −7',1);T10[8]=amp(9,'Op-amp không đảo, độ lợi +9',0)
// Chân xóa của 74LS90 theo số cuối MSSV. Q0 đã có hai dây nên lấy bit thấp nhất ở CP1.
const QN=['IC106.CP1','IC106.Q1','IC106.Q2','IC106.Q3'],QL=['QA','QB','QC','QD']
const clear=x=>{const on=[0,1,2,3].filter(i=>x&1<<i),l=i=>QL[i]+(i?'':', lấy ở CP1 vì đã nối chung với Q0,')
 if(x===10)return [['SW0d','IC106.R01','Mod 10 là vòng đếm sẵn có, SW0 chỉ làm nút xóa về 0.'],['IC106.R01','IC106.R02','Hai chân xóa nối chung.']]
 if(on.length===1)return [[QN[on[0]],'IC106.R01',x+' viết nhị phân chỉ có '+QL[on[0]]+' bằng 1. '+(on[0]?'Đưa '+QL[on[0]]:'QA lấy ở CP1, đưa')+' về chân xóa thứ nhất.'],['IC106.R01','IC106.R02','Nối luôn sang chân xóa thứ hai.']]
 if(on.length===2)return [[QN[on[0]],'IC106.R01',l(on[0])+' về chân xóa thứ nhất.'],[QN[on[1]],'IC106.R02',QL[on[1]]+' về chân xóa thứ hai.']]
 return [[QN[on[0]],'IC102.A0','Có ba bit bằng 1 nên cần thêm cổng AND 7408. '+l(on[0])+' vào ngõ thứ nhất.'],[QN[on[1]],'IC102.B0',QL[on[1]]+' vào ngõ thứ hai của cổng AND.'],['IC102.Y0','IC106.R01','Ngõ ra cổng AND về chân xóa thứ nhất.'],[QN[on[2]],'IC106.R02',QL[on[2]]+' về chân xóa thứ hai.']]}
T10[9]={title:'Đếm Mod X bằng 74LS90',plug:['IC106'],mod:1,opt:{key:'digit',label:'Số cuối MSSV',list:[0,1,2,3,4,5,6,7,8,9],def:5,say:v=>'X = '+v+' + 1 = '+(v+1)},show:c=>['pulse',...(c.opt===9?['sw']:[])],
 cases:Array.from({length:11},(_,i)=>({name:'Xung '+i,pulses:i})),
 steps:c=>[['MONO','IC106.CP0','Nút MONO cấp từng xung vào CP0, chân 14.'],['IC106.Q0','IC106.CP1','QA (Q0) nối sang CP1, chân 1, để đếm tiếp.'],...clear(c.opt+1),['IC106.R91','IC106.R92','Hai chân đặt 9 nối chung.'],['IC106.R92','G11','Giữ hai chân đặt 9 ở mức thấp.'],['IC106.Q3','LD3','QD, bit cao nhất, ra đèn LD3.'],['IC106.Q2','LD2','QC ra LD2.'],['IC106.Q1','LD1','QB ra LD1.'],['IC106.Q0','LD0','QA, bit thấp nhất, ra LD0.']],
 meas:QL.map((n,i)=>['q'+'abcd'[i],n+', chốt Q'+i,'vdc','IC106.Q'+i,GD,'V']),d:(p,c)=>({digit:c.opt}),
 map:[['CLK, chân 14','CP0'],['Chân 1','CP1'],['R0 chân 2, 3','R01, R02'],['Chân 6, 7','R91, R92'],['QA 12, QB 9, QC 8, QD 11','Q0, Q1, Q2, Q3'],['VCC 5, GND 10','Đã nối sẵn trên bo']],
 note:[L5,'Chọn số cuối MSSV ở khung Điều khiển trước khi nối. Đổi số thì chỉ các dây về chân xóa thay đổi.','Bộ đếm nhận cạnh xuống, nên số tăng khi thả nút MONO.','Trạng thái X chỉ tồn tại rất ngắn rồi bị xóa, nên đèn không kịp hiện số X.']}
return book
})()
if(typeof module!=='undefined')module.exports=KitBook
