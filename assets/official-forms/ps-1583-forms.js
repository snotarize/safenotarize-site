// Coordinates measured from the printed USPS PS 1583 (June 2024), page 1.
// Page 2 (instructions) and sections 13–14 (signatures) must remain untouched.
const tx=(id,en,ht,x,y,w,required=false,extra={})=>({id,label:[en,ht],slot:[x/2,y/2,w/2],required,...extra});
const choice=(id,en,ht,entries,required=false)=>({
  id,label:[en,ht],required,options:entries.map(([v,e,h,x,y])=>({value:v,label:[e,h],box:[x/2,y/2]}))
});
const group=(en,ht,fields)=>({title:[en,ht],fields});
const photoOptions=(x,y)=>[
 ['driver','State, territory or tribal driver/non-driver ID','Pyès idantite eta',x,y],
 ['military','Uniformed service ID','Pyès militè',x,y+20],
 ['passport','Passport','Paspò',x+176,y+20],
 ['naturalization','Certificate of naturalization','Sètifika natiralizasyon',x+330,y+20],
 ['access','U.S. access card','Kat aksè Etazini',x,y+40],
 ['consular','Matricula Consular','Kat konsila',x+176,y+40],
 ['resident','U.S. permanent resident card','Kat rezidan pèmanan',x+330,y+40],
 ['university','U.S. university ID card','Kat inivèsite Etazini',x,y+60],
 ['nexus','NEXUS card','Kat NEXUS',x+176,y+60]
];
const addrOptions=(x,y)=>[
 ['driver','State, territory or tribal driver/non-driver ID','Pyès idantite eta',x,y],
 ['lease','Current lease','Kontra lwaye aktyèl',x,y+21],
 ['insurance','Home or vehicle insurance policy','Asirans kay oswa machin',x+240,y+21],
 ['mortgage','Mortgage or deed of trust','Ipotèk oswa tit konfyans',x,y+41],
 ['vehicle','Vehicle registration card','Kat anrejistreman machin',x+240,y+41],
 ['voter','Voter card','Kat elektè',x+450,y+41]
];
export const ps1583={
 title:['Fill out USPS Form 1583','Ranpli Fòm USPS 1583'],
 intro:['Prepare the official application for a private mailbox. Copy the information from your mailbox provider and identification documents. Only complete sections that apply to you. Leave signature and date fields blank for your session.',
 'Prepare fòm ofisyèl pou yon bwat postal prive. Kopye enfòmasyon founisè bwat postal la ak pyès idantite yo. Ranpli sèlman seksyon ki aplikab. Pa siyen oswa mete dat siyati anvan sesyon an.'],
 filename:'USPS-PS-1583.pdf',template:'ps-1583-06-2024.pdf',source:'https://about.usps.com/forms/ps1583.pdf',
 recording:'https://about.usps.com/forms/ps1583.pdf#page=2',pageCount:2,
 groups:[
 group('Mailbox provider','Founisè bwat postal',[
 tx('opened','Date mailbox opened, if known','Dat ouvèti bwat la',45,179,270,false,{type:'date'}),
 tx('closed','Date mailbox closed, if applicable','Dat fèmti, si aplikab',332,179,270,false,{type:'date'}),
 tx('cmraStreet','Mailbox provider street address','Adrès founisè a',45,263,410,true),
 tx('pmb','Private mailbox number','Nimewo bwat postal prive',477,263,127,true),
 tx('cmraCity','City','Vil',45,331,270,true),tx('cmraState','State','Eta',332,331,90,true),tx('cmraZip','ZIP + 4','Kòd postal',440,331,160,true),
 choice('service','Type of mailbox use','Kalite itilizasyon bwat la',[['business','Business/organization','Biznis / òganizasyon',51,380],['personal','Residential/personal','Pèsonèl',268,380]],true)
 ]),
 group('Your name and contact','Non ak kontak ou',[
 tx('last','Last name','Siyati',45,475,172,true),tx('first','First name','Prenon',238,475,177,true),tx('middle','Middle initial','Inisyal lòt prenon',435,475,162),
 tx('phone','Phone number','Telefòn',45,539,270,true),tx('email','Email','Imèl',332,539,270,true,{type:'email'})
 ]),
 group('Your home address','Adrès lakay ou',[
 tx('homeStreet','Street home address','Adrès ri lakay',45,599,554,true),tx('homeCity','City','Vil',45,664,270,true),
 tx('homeState','State','Eta',332,664,76),tx('homeZip','ZIP + 4 / postal code','Kòd postal',423,664,80),tx('homeCountry','Country','Peyi',522,664,80,true),
 choice('protected','Court-ordered protected individual? Attach the order if yes.','Moun ki pwoteje pa lòd tribinal? Mete lòd la si wi.',[['yes','Yes','Wi',398,692],['no','No','Non',484,692]],true)
 ]),
 group('Your photo ID','Pyès idantite ak foto ou',[
 tx('photoName','Name on photo ID','Non sou pyès la',620,179,270,true),tx('photoNumber','Photo ID number','Nimewo pyès la',910,179,268,true),
 tx('photoIssuer','Issuing entity','Otorite ki bay pyès la',620,263,270,true),tx('photoExpiry','Expiration date, if applicable','Dat ekspirasyon',910,263,268,false,{type:'date'}),
 choice('photoType','Photo ID type','Kalite pyès ak foto',photoOptions(640,322),true)
 ]),
 group('Your address ID','Prèv adrès ou',[
 tx('addressName','Name on address ID','Non sou prèv adrès la',620,475,555,true),tx('addressStreet','Street home address as shown on address ID','Adrès sou prèv adrès la',620,539,555,true),
 tx('addressCity','City','Vil',620,602,270,true),tx('addressState','State','Eta',910,602,74),tx('addressZip','ZIP / postal code','Kòd postal',998,602,82),tx('addressCountry','Country','Peyi',1096,602,80,true),
 choice('addressType','Address ID type','Kalite prèv adrès',addrOptions(642,655),true)
 ])
 ],
 optionalGroups:[
 group('Authorized individual (if applicable)','Moun otorize (si aplikab)',[
 tx('authLast','Last name','Siyati',45,799,172),tx('authFirst','First name','Prenon',238,799,177),tx('authMiddle','Middle initial','Inisyal',435,799,162),
 tx('authPhone','Phone','Telefòn',45,863,270),tx('authEmail','Email','Imèl',332,863,270,false,{type:'email'}),
 tx('authStreet','Street home address','Adrès lakay',45,929,555),tx('authCity','City','Vil',45,991,270),tx('authState','State','Eta',332,991,76),tx('authZip','ZIP / postal code','Kòd postal',423,991,80),tx('authCountry','Country','Peyi',522,991,80)
 ]),
 group('Authorized individual photo ID (if applicable)','Pyès ak foto moun otorize a',[
 tx('authPhotoName','Name on photo ID','Non sou pyès la',620,799,270),tx('authPhotoNumber','Photo ID number','Nimewo pyès la',910,799,268),tx('authPhotoIssuer','Issuing entity','Otorite ki bay li',620,863,270),tx('authPhotoExpiry','Expiration date','Dat ekspirasyon',910,863,268,false,{type:'date'}),
 choice('authPhotoType','Photo ID type','Kalite pyès ak foto',photoOptions(644,916))
 ]),
 group('Authorized individual address ID (if applicable)','Prèv adrès moun otorize a',[
 tx('authAddressName','Name on address ID','Non sou pyès la',620,1077,555),tx('authAddressStreet','Street home address','Adrès lakay',620,1141,555),tx('authAddressCity','City','Vil',620,1203,270),tx('authAddressState','State','Eta',910,1203,74),tx('authAddressZip','ZIP / postal code','Kòd postal',998,1203,82),tx('authAddressCountry','Country','Peyi',1096,1203,80),
 choice('authAddressType','Address ID type','Kalite prèv adrès',addrOptions(643,1257))
 ]),
 group('Mail forwarding (if applicable)','Voye kourye lòt kote (si aplikab)',[
 tx('forwardStreet','Forwarding street address','Adrès pou voye kourye',45,1077,555),tx('forwardCity','City','Vil',45,1141,270),tx('forwardState','State','Eta',332,1141,76),tx('forwardZip','ZIP / postal code','Kòd postal',423,1141,80),tx('forwardCountry','Country','Peyi',522,1141,80),tx('forwardPhone','Phone','Telefòn',45,1203,270),tx('forwardEmail','Email','Imèl',332,1203,270)
 ]),
 group('Business details (if applicable)','Detay biznis (si aplikab)',[
 tx('businessName','Business or organization name','Non biznis',45,1296,340),tx('businessType','Type of business','Kalite biznis',408,1296,194),tx('businessStreet','Business street address','Adrès biznis',45,1360,555),
 tx('businessCity','City','Vil',45,1423,270),tx('businessState','State','Eta',332,1423,76),tx('businessZip','ZIP / postal code','Kòd postal',423,1423,80),tx('businessCountry','Country','Peyi',522,1423,80),
 tx('businessPhone','Phone','Telefòn',45,1485,270),tx('registration','Place of registration','Kote biznis anrejistre',332,1485,270)
 ]),
 group('Additional mail recipients (if applicable)','Lòt moun k ap resevwa kourye (si aplikab)',[
 tx('recipients','Names allowed under the form’s instructions','Non moun selon enstriksyon fòm nan',620,1360,555,false,{hint:['Read section 12 and footnote 13 on the official PDF before entering names.','Li seksyon 12 ak nòt 13 sou PDF ofisyèl la.']})
 ])
 ]
};
