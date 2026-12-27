'use strict'
// Kit DTCB của lớp: vị trí, chân cắm và linh kiện của toàn bo, lấy theo ảnh chụp kit.
// Đơn vị là điểm ảnh của ảnh gốc. x đi sang phải, z đi xuống khi chữ BO THUC HANH ở phía trên.
const KitBoard=(()=>{
const parts=[],pins={},studs=[],frames=[],notes=[]
const pin=(id,label,x,z,color,net='',o={})=>{pins[id]={id,label,x:Math.round(x),z:Math.round(z),color,net,...o};return id}
const stud=(id,label,x,z,color,net,text,box)=>{pin(id,label,x,z,color,net);studs.push({id,x:pins[id].x,z:pins[id].z,text,box})}
function part(o){parts.push(o);return o}
// Linh kiện nằm giữa hai cụm chốt: u là cụm trên hoặc trái, l là cụm dưới hoặc phải.
function two(name,kind,value,text,at,[pu,pl],color,o={}){
 const [xu,zu,xl,zl]=at.map(Math.round),h=Math.abs(zu-zl)<30,say=p=>p==='1'?(h?'đầu trái':'đầu trên'):p==='2'?(h?'đầu phải':'đầu dưới'):'cực '+p
 pin(name+'.'+pu,name+' · '+say(pu),xu,zu,color);pin(name+'.'+pl,name+' · '+say(pl),xl,zl,color)
 return part({name,kind,value,text,a:name+'.'+pu,b:name+'.'+pl,x:(xu+xl)/2,z:(zu+zl)/2,dir:h?'h':'v',...o})
}
const RED='red',WHITE='white',BLUE='blue',YEL='yellow',BLACK='black',GREEN='green'
/* Khối 3 */
stud('AC24','24~',947,64,WHITE,'24~','24~');stud('AC18','18~',947,161,WHITE,'18~','18~');stud('AC15','15~',947,255,WHITE,'15~','15~')
stud('AC6','6~ · khối 3',148,170,WHITE,'6~','6~');stud('AC0','0~ · khối 3',148,299,WHITE,'0~','0~')
const v3=(x)=>[x,46,x,305]
two('D301','D',0,'1N4007',v3(294),['A','K'],RED)
two('DZ301','Z',4.7,'4V7',v3(441),['K','A'],RED)
two('R301','R',1000,'1K',v3(572),['1','2'],RED)
two('LED301','socket',0,'LED',v3(697),['K','A'],RED,{plug:1})
two('LED302','socket',0,'LED',v3(794),['A','K'],RED,{plug:1})
/* Khối 4 */
pin('D401.~1','D401 · chân ~ trên',150,499,WHITE);pin('D401.~2','D401 · chân ~ dưới',154,608,WHITE)
pin('D401.+','D401 · cực +',344,414,WHITE);pin('D401.−','D401 · cực −',357,702,WHITE)
part({name:'D401',kind:'bridge',text:'3A',x:245,z:545})
const v4=x=>[x,402,x,714]
two('C106','C',220e-6,'220 50V',v4(504),['+','−'],WHITE,{r:60,h:125})
two('C105','C',220e-6,'220 50V',v4(666),['+','−'],WHITE,{r:60,h:125})
two('C401','C',1000e-6,'1000 35V',v4(854),['+','−'],WHITE,{r:84,h:170})
two('C402','C',1000e-6,'1000 35V',v4(1072),['+','−'],WHITE,{r:84,h:170})
/* Khối 4, hàng dưới */
const h4=z=>[165,z,428,z]
two('R401','R',1000,'1K',h4(904),['1','2'],BLUE)
two('D102','D',0,'1N4007',h4(1004),['A','K'],BLUE)
two('D101','D',0,'1N4007',h4(1094),['A','K'],BLUE)
const w4=x=>[x,855,x,1098]
two('R402','R',1000,'1K',w4(538),['1','2'],BLUE)
two('R403','R',10000,'10K',w4(631),['1','2'],BLUE)
two('R404','R',10000,'10K',w4(729),['1','2'],BLUE)
two('C403','C',47e-6,'47',w4(816),['+','−'],BLUE,{r:29,h:80})
two('C404','C',470e-6,'470 35V',w4(940),['+','−'],BLUE,{r:58,h:120})
two('C405','C',470e-6,'470 35V',w4(1072),['+','−'],BLUE,{r:58,h:120})
stud('VP4','+Vdc · khối 4',1256,854,GREEN,'VP','+Vdc');stud('G4','GND · khối 4',1256,971,BLACK,'GND','GND');stud('VN4','−Vdc · khối 4',1256,1083,BLUE,'VN','-Vdc')
/* Khối 5 và chốt nguồn xoay chiều bên trái */
stud('AC6b','6~ · khối 4',191,1242,WHITE,'6~','6~');stud('SW0','SW0 · A',312,1242,RED,'SW0','SW0')
stud('AC0b','0~ · khối 5',191,1494,WHITE,'0~','0~');stud('SW1','SW1 · B',322,1494,RED,'SW1','SW1')
stud('AC12','12~ · khối 6',193,1606,WHITE,'12~','12~')
const w5=x=>[x,1234,x,1465]
two('D501','D',0,'1N4007',w5(466),['A','K'],YEL)
two('D502','D',0,'1N4007',w5(564),['K','A'],YEL)
two('DZ501','none',0,'4V7',w5(660),['K','A'],YEL)
two('DZ502','none',0,'4V7',w5(787),['A','K'],YEL)
two('R501','R',470,'470',w5(900),['1','2'],YEL)
two('LED501','none',0,'LED',w5(990),['A','K'],YEL)
two('C501','cer',10e-9,'103',w5(1082),['+','−'],YEL)
two('C502','C',10e-6,'10',w5(1167),['+','−'],YEL,{r:29,h:72})
stud('V5','+5V',1256,1234,RED,'5V','+5V');stud('G5','GND · khối 5',1256,1450,BLACK,'GND','GND')
/* Khối 13 */
stud('VP13','+Vdc · khối 13',1255,86,GREEN,'VP','+Vdc');stud('G13','GND · khối 13, bên trái',1252,466,BLACK,'GND','GND');stud('VN13','−Vdc · khối 13',1258,704,BLUE,'VN','-Vdc')
const hi=x=>[x,170,x,383],lo=x=>[x,472,x,704]
two('R1301','R',220,'220/1W',[1358,86,1358,383],['1','2'],YEL,{big:1,w:1})
two('R1303','none',0,'220/0.5W',lo(1358),['1','2'],YEL)
two('R1304','none',0,'220/0.5W',lo(1486),['1','2'],YEL)
two('R1305','R',1000,'1K',lo(1617),['1','2'],YEL)
two('DZ1301','Z',4.7,'4V7',lo(1717),['K','A'],YEL)
two('DZ1302','none',0,'4V7',lo(1855),['K','A'],YEL)
two('C1301','C',1e-7,'.1',hi(1450),['+','−'],YEL,{r:29,h:80,lean:.3})
two('C1302','C',1e-7,'.1',hi(1792),['+','−'],YEL,{r:29,h:80,lean:.3})
two('C1303','C',1e-7,'.1',hi(1874),['−','+'],YEL,{r:29,h:80,lean:.3})
two('C1304','C',1e-7,'.1',hi(2291),['−','+'],YEL,{r:29,h:80,lean:-.25})
two('C1305','C',1e-7,'.1',hi(2811),['+','−'],YEL,{r:29,h:80,lean:.1})
two('C1306','C',10e-6,'10',lo(2814),['+','−'],YEL,{r:29,h:80})
two('R1306','R',4700,'4K7',lo(2477),['1','2'],YEL)
two('R1307','R',2200,'2K2',lo(2558),['1','2'],YEL)
two('R1308','R',10000,'10K',lo(2643),['1','2'],YEL)
two('R1309','R',220,'220',lo(2730),['1','2'],YEL)
two('R1302','R',220,'220',hi(2640),['1','2'],YEL)
two('D1301','D',0,'1N4007',hi(2727),['K','A'],YEL)
const color={VI:BLUE,VO:WHITE,GND:BLACK,ADJ:RED}
function ic(name,model,xs,labels,legs,order){
 labels.forEach((l,i)=>pin(name+'.'+l,name+' · '+l,xs[i],383,color[l],l==='GND'?'GND':''))
 part({name,kind:'ic',text:model,x:legs[1],z:230,legs,labels,order,plug:1})
}
ic('IC1301','7805',[1533,1617,1705],['VI','GND','VO'],[1558,1614,1670],['VI','GND','VO'])
ic('IC1302','7905',[1955,2037,2121],['GND','VI','VO'],[1980,2035,2090],['GND','VI','VO'])
ic('IC1303','317',[2383,2471,2555],['VO','ADJ','VI'],[2410,2467,2524],['ADJ','VO','VI'])
ic('IC1304','337',[2893,2977,3061],['ADJ','VI','VO'],[2920,2977,3034],['ADJ','VI','VO'])
// Đế transistor: B một bên, C trên, E dưới. Đế trống như trong ảnh, phải cắm transistor.
function bjt(name,model,x,[bx,bz],[cx,cz],[ex,ez],color=YEL,o={}){
 pin(name+'.B',name+' · B',bx,bz,color);pin(name+'.C',name+' · C',cx,cz,color);pin(name+'.E',name+' · E',ex,ez,color)
 part({name,kind:'bjt',text:model,x,z:bz,plug:1,...o})
}
bjt('Q1301','C1815',2012,[1952,590],[2062,472],[2062,704]);bjt('Q1302','D468',2306,[2246,590],[2356,472],[2356,704])
stud('G13b','GND · khối 13, bên phải',2211,472,BLACK,'GND','GND')
function pot(name,text,xs,z,kx,kz,color,cap,value=10000){
 xs.forEach((x,i)=>pin(name+'.'+(i+1),name+' · chân '+(i+1),x,z,color))
 part({name,kind:'pot',value,text,x:kx,z:kz,xs,pz:z,cap})
}
pot('VR1301','10K',[2899,2980,3061],504,2982,712,YEL,'nut')
/* Khối 16 */
two('R1601','R',100,'100',[3160,161,3160,393],['1','2'],RED)
two('R1602','R',100000,'100K',[3243,161,3243,393],['1','2'],RED)
two('R1603','R',1000,'1K',[3326,161,3326,393],['1','2'],RED)
pot('VR1601','10K',[3160,3243,3326],499,3245,716,RED,'blue')


/* Các khối còn lại đọc từ ảnh chụp từng phần, mỗi ảnh có một phép quy đổi về cùng hệ tọa độ. */
const P2=(x,z)=>[3160+1.596*(x-898),161+1.634*(z-120)],P3=(x,z)=>[1.643*x-23,1234+1.55*(z-68)]
const P4=(x,z)=>[2677+1.5915*(x-403),2769+1.52*(z-1100)],P5=(x,z)=>[3842+1.479*(x-645),2267+1.5*(z-858)]
const P7=(x,z)=>[3838+1.275*(x-690),2502.5+1.23*(z-138)]
const V=(P,name,kind,value,text,x,z1,z2,ends,color,o)=>{const a=P(x,z1),b=P(x,z2);return two(name,kind,value,text,[a[0],a[1],a[0],b[1]],ends,color,o)}
const H=(P,name,kind,value,text,z,x1,x2,ends,color,o)=>{const a=P(x1,z),b=P(x2,z);return two(name,kind,value,text,[a[0],a[1],b[0],a[1]],ends,color,o)}
const S=(P,id,label,x,z,color,net,text)=>stud(id,label,...P(x,z),color,net,text)
const Q=(P,name,model,x,b,c,e,color,o)=>bjt(name,model,P(x,0)[0],P(...b),P(...c),P(...e),color,o)
const N12=['1','2'],AK=['A','K'],KA=['K','A'],PM=['+','−'],MP=['−','+'],small={r:29,h:76}
/* Khối 6 */
stud('AC12b','12~ · khối 6, chốt dưới',193,1756,WHITE,'12~','12~')
const g6=x=>[x,1601,x,1826]
two('R601','R',1e6,'1M',g6(317),N12,GREEN)
bjt('Q601','C1815',486,[401,1715],[555,1601],[552,1829],GREEN)
bjt('Q602','2SK30',738,[659,1715],[810,1601],[810,1834],GREEN,{kind:'fet',plug:0})
two('R602','R',1000,'1K',g6(946),N12,GREEN);two('D601','D',0,'1N4007',g6(1037),AK,GREEN)
stud('V6','+5V · khối 6',1204,1612,RED,'5V','+5V');stud('G6','GND · khối 6',1204,1838,BLACK,'GND','GND')
/* Khối 7 và 8 */
stud('P7','+12V · khối 7',191,1978,YEL,'+12V','+12V');stud('G7','GND · khối 7',202,2198,BLACK,'GND','GND')
const g7=x=>[x,1973,x,2198]
two('C701','C',1e-6,'1',g7(284),PM,RED,{...small,lean:.9})
two('R701','R',1.5e6,'1M5',g7(376),N12,RED);two('R702','R',33e3,'33K',g7(465),N12,RED);two('R703','R',6800,'6K8',g7(555),N12,RED);two('R704','R',1e6,'1M',g7(646),N12,RED)
bjt('Q701','C1815',803,[725,2085],[856,1976],[853,2198],RED)
two('C702','C',1e-6,'1',g7(963),MP,RED,small);two('C703','C',47e-6,'47',g7(1053),PM,RED,small)
two('R705','R',1500,'1K5',g7(1140),N12,RED);two('R706','R',1000,'1K',g7(1226),N12,RED);two('R707','R',4700,'4K7',g7(1316),N12,RED);two('R708','R',1000,'1K',g7(1406),N12,RED);two('R709','R',2000,'2K',g7(1489),N12,RED);two('R710','R',220,'220',g7(1576),N12,RED)
stud('P8','+12V · khối 8',1669,1978,YEL,'+12V','+12V');stud('G8','GND · khối 8',1661,2198,BLACK,'GND','GND')
/* Khối 9 và 10 */
const g9=(name,kind,v,t,x,ends=N12,o)=>V(P3,name,kind,v,t,x,768,912,ends,WHITE,o)
g9('C901','C',1e-6,'1',143,PM,{...small,lean:.6});g9('R901','R',1e6,'1M',207);g9('R902','R',1e5,'100K',262);g9('R903','R',24e3,'24K',315)
bjt('Q901','2SK30',P3(430,0)[0],P3(380,840),P3(462,768),P3(470,912),WHITE,{kind:'fet',plug:0})
g9('C902','C',1e-6,'1',580,PM,small);g9('C903','C',47e-6,'47',632,PM,small);g9('R904','R',1e4,'10K',687);g9('C904','C',47e-6,'47',740,PM,small);g9('R905','R',2200,'2K2',792);g9('R906','R',470,'470',845);g9('R907','R',3000,'3K',900)
bjt('Q902','BS170',P3(985,0)[0],P3(943,840),P3(1033,775),P3(1028,917),WHITE,{kind:'fet',plug:0})
S(P3,'P10','+12V · khối 10',1095,775,YEL,'+12V','+12V');S(P3,'G10','GND · khối 10',1090,917,BLACK,'GND','GND')
const g10=(name,kind,v,t,x,ends=N12,o)=>V(P3,name,kind,v,t,x,775,917,ends,WHITE,o)
g10('R908','R',1000,'1K',1155);g10('R909','R',100,'100',1210);g10('C905','C',1e-6,'1',1260,PM,small);g10('R910','R',1e5,'100K',1312)
pot('VR901','1K',[1380,1430,1480].map(x=>P3(x,0)[0]),P3(0,765)[1],...P3(1450,898),WHITE,'yellow',1000)
Q(P3,'Q903','C1815',1130,[1088,628],[1180,555],[1178,700],WHITE);V(P3,'R911','R',4700,'4K7',1238,557,700,N12,WHITE)
Q(P3,'Q904','D468',1335,[1293,630],[1380,560],[1378,702],WHITE);V(P3,'R912','R',22e3,'22K',1442,560,702,N12,WHITE);V(P3,'R913','R',47e3,'47K',1495,560,702,N12,WHITE);V(P3,'C906','C',1e-6,'1',1540,560,702,PM,WHITE,small)
S(P4,'P10b','+12V · khối 10, bên phải',335,597,YEL,'+12V','+12V');S(P4,'G10b','GND · khối 10, bên phải',342,738,BLACK,'GND','GND');S(P4,'V10','+5V · khối 10',342,820,RED,'5V','+5V');S(P4,'G10c','GND · khối 10, góc dưới',345,960,BLACK,'GND','GND')
/* Khối 12, hàng trái */
const T12=2663,B12=2880,g12=(name,kind,v,t,x,ends=N12,o)=>two(name,kind,v,t,[x,T12,x,B12],ends,BLUE,o)
stud('SW0c','SW0 · A, khối 12 bên trái',199,T12,RED,'SW0','SW0 A');stud('V12b','+5V · khối 12, bên trái',289,T12,RED,'5V','+5V')
stud('SW1c','SW1 · B, khối 12 bên trái',199,B12,RED,'SW1','SW1 B');stud('G12b','GND · khối 12, bên trái',297,B12,BLACK,'GND','GND')
pot('VR1201','10K',[396,490,580],T12,455,2925,BLUE,'yellow')
g12('CDS1201','cds',0,'CDS',687);g12('C1201','C',10e-6,'10',774,PM,small);g12('R1201','R',4700,'4K7',869);g12('R1202','R',1e4,'10K',958);g12('R1203','R',47e3,'47K',1040);g12('R1204','R',1e5,'100K',1127);g12('R1205','R',220e3,'220K',1214);g12('R1206','R',1e6,'1M',1305)
stud('P12','+12V · khối 12',1393,T12,YEL,'+12V','+12V');stud('V12','+5V · khối 12',1482,T12,RED,'5V','+5V');stud('G12a','GND · khối 12, giữa',1382,B12,BLACK,'GND','GND')
bjt('Q1201','C1815',1574,[1505,2779],[1658,T12],[1650,B12],BLUE)
g12('R1207','R',330,'330',1740);g12('LED1201','socket',0,'LED',1825,AK,{plug:1});g12('R1208','R',1e4,'10K',1908);g12('R1209','R',1000,'1K',1993);g12('R1210','R',1200,'1K2',2080)
bjt('Q1202','C1815',2225,[2162,2779],[2307,T12],[2302,B12],BLUE)
g12('D1201','D',0,'1N4007',2400,AK);g12('D1202','D',0,'1N4007',2491,AK);g12('C1202','C',1e-7,'.1',2567,PM,small);stud('G12','GND · khối 12',2652,B12,BLACK,'GND','GND')
/* Khối 12, mạch đa hài */
const w12=(name,kind,v,t,x,a,b,ends=N12,o)=>two(name,kind,v,t,[x,a,x,b],ends,BLUE,o),h12=(name,kind,v,t,z,a,b,ends=N12,o)=>two(name,kind,v,t,[a,z,b,z],ends,BLUE,o)
w12('R1211','R',1000,'1K',2674,2237,2454);w12('LED1202','socket',0,'LED',2674,2535,2731,AK,{plug:1})
h12('C1210','C',1e-4,'100',2237,2763,2991,PM,{r:52,h:110});h12('R1212','R',1000,'1K',2318,2763,2991);h12('R1213','R',1e4,'10K',2397,2763,2991)
bjt('Q1203','C1815',2838,[2904,2524],[2763,2483],[2763,2690],BLUE)
w12('R1214','R',1e4,'10K',2991,2476,2690);w12('D1203','D',0,'1N4007',3073,2237,2454,AK)
h12('C1211','C',1e-4,'100',2237,3155,3381,MP,{r:52,h:110});h12('R1216','R',1e4,'10K',2318,3155,3381);h12('D1204','D',0,'1N4007',2397,3155,3381,KA)
w12('R1215','R',1e4,'10K',3155,2476,2690);bjt('Q1204','C1815',3310,[3240,2524],[3381,2476],[3381,2676],BLUE)
w12('R1217','R',1000,'1K',3468,2237,2454);w12('LED1203','socket',0,'LED',3468,2535,2731,AK,{plug:1})
pin('BTN1201.1','BTN1201 · chân 1',2766,2780,BLUE);pin('BTN1201.2','BTN1201 · chân 2',2848,2780,BLUE);part({name:'BTN1201',kind:'btn',x:2800,z:2905,cap:'green',text:'(ON)'})
stud('SW1d','SW1 · B, khối 12 bên phải',2930,2775,RED,'SW1','SW1 B');stud('SW0d','SW0 · A, khối 12 bên phải',3012,2775,RED,'SW0','SW0 A')
for(const [k,x,z] of [['DIS',3096,2775],['TRIG',3096,2880],['THR',3096,2974],['OUT',3330,2866],['RST',3330,2974]])pin('IC201.'+k,'IC201 · '+k,x,z,YEL)
part({name:'IC201',kind:'dip',model:'555',text:'IC555',n:8,x:3212,z:2885,plug:1});stud('G12c','GND · khối 12, cạnh IC555',3453,2873,BLACK,'GND','GND')
/* Module relay */
const gr=(name,kind,v,t,x,ends=N12,o)=>two(name,kind,v,t,[x,1918,x,2130],ends,YEL,o)
gr('R74','R',1500,'1K5',2914);gr('R73','R',1500,'1K5',3003);bjt('Q16','C1815',3134,[3062,2024],[3184,1918],[3184,2130],YEL);gr('D7','D',0,'1N4007',3270,KA)
pin('RL.1','RELAY · cuộn dây, chốt trên',3354,1922,YEL);pin('RL.2','RELAY · cuộn dây, chốt dưới',3354,2004,YEL);part({name:'RL',kind:'relay',text:'RY12W-K',x:3530,z:1962})
two('R72','led72',1000,'1K + LED7',[3354,2085,3664,2085],KA,YEL)
/* Khối 15 */
S(P3,'AC6c','6~ · khối 15',850,100,WHITE,'6~','6~');S(P3,'AC0c','0~ · khối 15',848,335,WHITE,'0~','0~');S(P3,'G15a','GND · khối 15, bên trái',842,465,BLACK,'GND','GND')
V(P3,'C1504','cer',47e-9,'.047',905,335,462,PM,GREEN);V(P3,'R1517','R',100,'100',965,335,462,N12,GREEN)
const q15=(n,v,t,x)=>V(P3,'R15'+n,'R',v,t,x,25,172,N12,GREEN)
q15('03',5600,'5K6',1035);q15('04',5600,'5K6',1095);q15('05',15e3,'15K',1150);q15('06',22e3,'22K',1205);q15('07',1000,'1K',1295);q15('08',1000,'1K',1350);q15('09',1000,'1K',1402);q15('11',82e3,'82K',1470);q15('12',3000,'3K',1520)
H(P3,'C1505','cer',1e-8,'.01',238,1040,1148,PM,GREEN);H(P3,'C1506','cer',1e-8,'.01',238,1205,1308,PM,GREEN);H(P3,'C1507','cer',1e-8,'.01',240,1362,1466,PM,GREEN)
pot('VR1501','20K',[1040,1095,1148].map(x=>P3(x,0)[0]),P3(0,300)[1],...P3(1095,440),GREEN,'white',20000);pot('VR1502','10K',[1200,1255,1308].map(x=>P3(x,0)[0]),P3(0,300)[1],...P3(1262,440),GREEN,'yellow')
pin('BTN1501.1','BTN1501 · chân 1',...P3(1372,307),GREEN);pin('BTN1501.2','BTN1501 · chân 2',...P3(1432,307),GREEN);{const [x,z]=P3(1400,408);part({name:'BTN1501',kind:'btn',x,z,cap:'red',text:'(ON/OFF)'})}
S(P2,'P15','+12V · khối 15',540,635,YEL,'+12V','+12V');H(P2,'C1502','C',1e-6,'1',637,645,770,PM,GREEN,small);H(P2,'C1503','C',1e-6,'1',637,818,932,PM,GREEN,small)
H(P2,'R1513','R',6800,'6K8',712,541,680,N12,GREEN);H(P2,'R1514','R',1e4,'10K',706,741,875,N12,GREEN)
function op(P,name,left,right,z1,z2,zo,fitted,xic){
 pin(name+'.V+',name+' · V+ (không đảo)',...P(left,z1),RED);pin(name+'.V−',name+' · V− (đảo)',...P(left,z2),BLUE);pin(name+'.Vo',name+' · Vo (ngõ ra)',...P(right,zo),YEL)
 const [x,z]=P(xic,(z1+z2)/2+4);part({name,kind:'dip',model:'741',text:'LM741',n:8,x,z,...(fitted?{}:{plug:1})})
}
op(P2,'IC1501',543,683,760,815,805,1,612);op(P2,'IC1502',741,873,755,806,803,1,810)
Q(P2,'Q1501','C1815',515,[480,943],[548,872],[550,1005],GREEN)
H(P2,'R1518','R',1000,'1K',860,600,736,N12,GREEN);H(P2,'C1508','C',1e-6,'1',915,600,736,PM,GREEN,small);H(P2,'C1509','C',47e-6,'47',966,600,736,PM,GREEN,small);H(P2,'R1519','R',560,'560',1020,600,736,N12,GREEN)
pot('VR1503','200K',[2975,3060,3136],1373,3060,1590,GREEN,'white',200000);S(P2,'N15','−12V · khối 15',935,915,BLUE,'−12V','−12V');S(P2,'G15b','GND · khối 15, bên dưới',550,1082,BLACK,'GND','GND')
V(P2,'R1515','R',1e4,'10K',930,690,820,N12,GREEN);V(P2,'R1516','R',62e3,'62K',988,635,750,N12,GREEN);V(P2,'C1510','cer',47e-9,'.047',990,820,945,PM,GREEN)
Q(P2,'Q1502','C1815',1070,[1036,690],[1110,632],[1110,765],GREEN);V(P2,'C1513','cer',1e-9,'1n',1165,632,765,PM,GREEN);V(P2,'R1521','R',2200,'2K2',1216,632,765,N12,GREEN)
V(P2,'R1520','R',1e5,'100K',1062,820,945,N12,GREEN);V(P2,'C1511','C',1e-6,'1',1115,820,945,PM,GREEN,small);V(P2,'C1512','C',1e-6,'1',1166,820,945,PM,GREEN,small)
S(P2,'P15b','+12V · khối 15, bên phải',1285,630,YEL,'+12V','+12V');S(P2,'G15','GND · khối 15, bên phải',1280,905,BLACK,'GND','GND')
/* Khối 16, nửa trên bên phải */
S(P2,'V16','+5V · khối 16',1055,95,RED,'5V','+5V');S(P2,'G16','GND · khối 16',1055,360,BLACK,'GND','GND')
V(P2,'LED1601','socket',0,'LED',1222,152,292,AK,RED,{plug:1});V(P2,'C1601','C',1e-6,'1',1274,152,292,PM,RED,small);V(P2,'R1604','R',1e4,'10K',1325,152,292,N12,RED);V(P2,'LED1602','socket',0,'LED',1376,152,292,AK,RED,{plug:1});V(P2,'R1606','R',1000,'1K',1426,152,292,N12,RED)
S(P2,'AC0d','0~ · khối 16',1325,95,WHITE,'0~','0~');H(P2,'R1605','R',1e6,'1M',342,1218,1352,N12,RED)
H(P2,'D1601','D',0,'1N4007',345,1462,1585,KA,RED);H(P2,'R1608','R',1e5,'100K',393,1462,1585,N12,RED);H(P2,'R1607','R',1e4,'10K',442,1462,1585,N12,RED)
;[['1601','red','(ON/OFF)',1086,1135,1110],['1602','green','(ON)',1218,1270,1245],['1603','green','(ON)',1348,1402,1378]].forEach(([n,c,t,a,b,m])=>{const N='BTN'+n;pin(N+'.1',N+' · chân 1',...P2(a,412),RED);pin(N+'.2',N+' · chân 2',...P2(b,412),RED);const [x,z]=P2(m,498);part({name:N,kind:'btn',x,z,cap:c,text:t})})
/* Khối 16, nửa dưới */
S(P5,'P16','+12V · khối 16',585,70,YEL,'+12V','+12V')
V(P5,'CDS1601','cds',0,'CDS',680,100,238,N12,WHITE);H(P5,'R1613','R',100,'100',66,738,885,N12,WHITE);H(P5,'R1614','R',1e4,'10K',125,738,885,N12,WHITE)
op(P5,'IC1601',740,885,185,240,238,0,814);V(P5,'R1615','R',1e5,'100K',940,125,272,N12,WHITE);H(P5,'LED1603','socket',0,'LED',67,940,1077,AK,WHITE,{plug:1})
Q(P5,'Q1602','C1815',1030,[985,200],[1077,127],[1078,272],WHITE);V(P5,'R1617','R',1000,'1K',1140,182,328,N12,WHITE);V(P5,'R1618','R',1000,'1K',1194,182,328,N12,WHITE)
H(P5,'R1616','R',4700,'4K7',328,940,1086,N12,WHITE);H(P5,'D1602','D',0,'1N4007',382,940,1086,AK,WHITE)
{const [x]=P5(840,0),k=[305,358,413].map(z=>P5(0,z)[1]);k.forEach((z,i)=>pin('VR1603.'+(i+1),'VR1603 · chân '+(i+1),x,z,WHITE));const [kx,kz]=P5(692,358);part({name:'VR1603',kind:'pot',value:1e5,text:'100K',x:kx,z:kz,side:1,cap:'gray'})}
/* Khối IC số. Hàng chốt đôi, mỗi chốt cắm được hai dây. */
function gatesIC(name,model,text,color,xl,xr,z0,left,right,o={}){
 const go=(x,side)=>side.forEach((k,i)=>pin(name+'.'+k,name+' · '+k,x,z0+i*34,color,'',{small:1}))
 go(xl,left);go(xr,right);part({name,kind:'dip',model,text,n:o.n||14,x:(xl+xr)/2+(o.dx||0),z:z0+85,long:1,...o})
}
const L2=['A0','B0','Y0','A1','B1','Y1'],R2=['A3','B3','Y3','A2','B2','Y2']
gatesIC('IC101','7400','7400N',BLACK,3761,4030,1702,L2,R2);gatesIC('IC103','7414','7414N',WHITE,4108,4374,1702,['A0','Y0','A1','Y1','A2','Y2'],['A5','Y5','A4','Y4','A3','Y3'])
gatesIC('IC102','7408','74S08N',BLUE,3765,4034,1935,L2,R2);gatesIC('IC104','7432','7432N',GREEN,4111,4382,1935,L2,R2)
gatesIC('IC106','7490','7490N',YEL,4453,4718,1935,['CP0','CP1','R01','R02','R91','R92'],['Q0','Q1','Q2','Q3'],{plug:1})
part({name:'IC105',kind:'dip',model:'74247',text:'74247',n:16,long:1,x:4598,z:1787,plug:0,bare:1});part({name:'SEG',kind:'seg',x:4850,z:1800})
;[3,2,1,0].forEach((n,i)=>{pin('LD'+n,'LD'+n+' · đèn báo mức',4958,1826+i*34,BLUE,'',{small:1});part({name:'LD'+n,kind:'ld',x:5032,z:1826+i*34,a:'LD'+n})})
/* Khối 14 */
const pots14=[['VR1403',[2267,2345,2423],2360],['VR1401',[2503,2580,2655],2590],['VR1402',[2738,2816,2894],2830]]
for(const [n,zs,kz] of pots14){zs.forEach((z,i)=>pin(n+'.'+(i+1),n+' · chân '+(i+1),3842,z,RED));part({name:n,kind:'pot',value:1e4,text:'10K',x:3625,z:kz,side:1,cap:n==='VR1402'?'white':'red'})}
S(P5,'P14','+12V · khối 14',715,818,YEL,'+12V','+12V');S(P5,'G14a','GND · khối 14, bên trái',715,1062,BLACK,'GND','GND');S(P5,'N14','−12V · khối 14',715,1303,BLUE,'−12V','−12V')
V(P5,'R1402','R',1000,'1K',715,873,1015,N12,RED);V(P5,'R1403','R',4700,'4K7',770,873,1015,N12,RED);V(P5,'R1404','R',1000,'1K',715,1118,1257,N12,RED);V(P5,'R1405','R',1e4,'10K',770,1118,1257,N12,RED)
const h14=(name,kind,v,t,z,a,b,ends=N12,o)=>H(P5,name,kind,v,t,z,a,b,ends,RED,o)
h14('CDS1401','cds',0,'CDS',858,840,980);h14('R1401','R',4700,'4K7',912,840,980);op(P5,'IC1401',840,980,1008,1060,1055,0,908)
h14('R1406','R',1000,'1K',1130,840,980);h14('R1407','R',1e5,'100K',1180,840,980);h14('R1408','R',1e4,'10K',1242,840,980);h14('R1409','R',1e4,'10K',1291,840,980)
h14('LED1401','ir',0,'ledthu',828,1050,1190,KA);h14('LED1402','ir',1,'ledphat',885,1050,1190,AK);h14('R1410','R',1200,'1K2',940,1050,1190);op(P5,'IC1402',1050,1190,1005,1058,1055,1,1122)
h14('R1411','R',1e5,'100K',1127,1050,1190);h14('R1412','R',22e3,'22K',1180,1050,1190);h14('R1413','R',2e4,'20K',1242,1050,1190);h14('R1414','R',47e3,'47K',1291,1050,1190)
S(P5,'P14b','+12V · khối 14, bên phải',1262,808,YEL,'+12V','+12V');S(P5,'G14','GND · khối 14, bên phải',1262,1014,BLACK,'GND','GND');S(P5,'N14b','−12V · khối 14, bên phải',1262,1305,BLUE,'−12V','−12V')
h14('R1416','R',1e4,'10K',860,1262,1405);h14('R1417','R',330,'330',912,1262,1405);h14('C1401','C',1e-6,'1',965,1262,1405,PM,small);h14('C1402','C',1e-6,'1',1072,1262,1405,PM,small);h14('C1403','cer',1e-8,'.01',1122,1262,1405,PM);h14('C1404','C',1e-6,'1',1172,1262,1405,PM,small);h14('R1415','R',47e3,'47K',1242,1262,1405)
/* Khối 11 và phần nguồn. Phần khuếch đại âm thanh không dùng trong các bài này nên chỉ vẽ khung. */
S(P7,'CLK','CLK · xung liên tục',597,795,RED,'','CLK');S(P7,'MONO','MONO · xung từng nhịp',660,795,YEL,'MONO','MONO')
S(P7,'P11','+12V · phần nguồn',773,985,YEL,'+12V','+12V');S(P7,'VP11','+Vdc · phần nguồn',773,1062,WHITE,'VP','+Vdc');S(P7,'V11','+5V · phần nguồn',773,1138,RED,'5V','+5V')
S(P7,'N11','−12V · phần nguồn',930,1062,GREEN,'−12V','−12V');S(P7,'N5','−5V · phần nguồn',930,1138,BLUE,'−5V','−5V');S(P7,'G11','GND · phần nguồn',1562,795,BLACK,'GND','GND')
part({name:'SW1',kind:'sw',x:P7(255,0)[0]-22,z:P7(0,1120)[1]});part({name:'SW0',kind:'sw',x:P7(307,0)[0]+22,z:P7(0,1120)[1]})
{const [x,z]=P7(628,700);part({name:'MONOBTN',kind:'btn',x,z:z+10,cap:'yellow',text:'MONO',virtual:1})}
{const a=P7(1355,1120),b=P7(1505,1120);part({name:'VDC−',kind:'pot',x:a[0],z:a[1],cap:'blue',text:'−Vdc',side:1,value:1,vdc:1});part({name:'VDC+',kind:'pot',x:b[0],z:b[1],cap:'red',text:'+Vdc',side:1,value:1,vdc:1})}
/* Máy phát sóng đặt cạnh bo. */
pin('GEN.S','Máy phát · dây tín hiệu',5310,2330,RED,'GEN');pin('GEN.G','Máy phát · dây mass',5430,2330,BLACK,'GENG');part({name:'GEN',kind:'gen',x:5400,z:2080})
frames.push([92,-4,1130,356],[92,362,1130,394],[92,802,1236,360],[92,1174,1236,354],[92,1540,1236,344],[92,1896,1648,366],[92,2274,2540,320],[1752,1896,892,366],[92,2606,3470,340],[1212,4,1896,772],[3118,4,1890,936],[1350,952,2380,700],[3742,1040,1266,590],[2660,1860,1062,316],[3742,1650,1300,500],[2660,2188,850,404],[3528,2188,1510,752],[92,3060,3110,740],[3210,3060,1820,740])
notes.push([1500,3400,'Khối 11 · khuếch đại âm thanh, không dùng trong các bài này',46],[4500,3420,'PHẦN NGUỒN',44])
const badges=[['3',1180,34],['4',1180,394],['4',122,832],['5',122,1330],['6',122,1690],['7',122,2060],['8',122,2125],['9',122,2390],['10',122,2465],['12',122,2770],['13',2150,44],['15',1374,985],['16',3388,40],['14',3560,2222],['11',130,3100]]
const byName=Object.fromEntries(parts.map(p=>[p.name,p]))
const size={L:60,R:5080,TOP:-60,BOT:3860}
return {parts,pins,studs,frames,notes,badges,byName,size}
})()
if(typeof module!=='undefined')module.exports=KitBoard
