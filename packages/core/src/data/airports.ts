// Major international airports for the flight enquiry From / To fields.
// Weighted toward routes out of the UAE; the field also accepts free text,
// so a missing airport never blocks an enquiry.
//
// Format per line: IATA|City|Airport name|ISO2 country

const RAW = `
DXB|Dubai|Dubai International|AE
DWC|Dubai|Al Maktoum International|AE
AUH|Abu Dhabi|Zayed International|AE
SHJ|Sharjah|Sharjah International|AE
RKT|Ras Al Khaimah|Ras Al Khaimah International|AE
DOH|Doha|Hamad International|QA
BAH|Manama|Bahrain International|BH
KWI|Kuwait City|Kuwait International|KW
MCT|Muscat|Muscat International|OM
SLL|Salalah|Salalah International|OM
RUH|Riyadh|King Khalid International|SA
JED|Jeddah|King Abdulaziz International|SA
MED|Madinah|Prince Mohammad bin Abdulaziz|SA
DMM|Dammam|King Fahd International|SA
AMM|Amman|Queen Alia International|JO
BEY|Beirut|Rafic Hariri International|LB
CAI|Cairo|Cairo International|EG
HRG|Hurghada|Hurghada International|EG
SSH|Sharm El Sheikh|Sharm El Sheikh International|EG
IST|Istanbul|Istanbul Airport|TR
SAW|Istanbul|Sabiha Gökçen|TR
AYT|Antalya|Antalya Airport|TR
TBS|Tbilisi|Tbilisi International|GE
BUS|Batumi|Batumi International|GE
EVN|Yerevan|Zvartnots International|AM
GYD|Baku|Heydar Aliyev International|AZ
ALA|Almaty|Almaty International|KZ
NQZ|Astana|Nursultan Nazarbayev International|KZ
TAS|Tashkent|Islam Karimov Tashkent International|UZ
SVO|Moscow|Sheremetyevo|RU
DME|Moscow|Domodedovo|RU
LED|Saint Petersburg|Pulkovo|RU
BOM|Mumbai|Chhatrapati Shivaji Maharaj International|IN
DEL|Delhi|Indira Gandhi International|IN
BLR|Bengaluru|Kempegowda International|IN
MAA|Chennai|Chennai International|IN
HYD|Hyderabad|Rajiv Gandhi International|IN
COK|Kochi|Cochin International|IN
CCJ|Kozhikode|Calicut International|IN
TRV|Thiruvananthapuram|Trivandrum International|IN
CCU|Kolkata|Netaji Subhas Chandra Bose International|IN
AMD|Ahmedabad|Sardar Vallabhbhai Patel International|IN
GOI|Goa|Dabolim|IN
GOX|Goa|Manohar International|IN
JAI|Jaipur|Jaipur International|IN
LKO|Lucknow|Chaudhary Charan Singh International|IN
ATQ|Amritsar|Sri Guru Ram Dass Jee International|IN
KHI|Karachi|Jinnah International|PK
LHE|Lahore|Allama Iqbal International|PK
ISB|Islamabad|Islamabad International|PK
PEW|Peshawar|Bacha Khan International|PK
DAC|Dhaka|Hazrat Shahjalal International|BD
CGP|Chittagong|Shah Amanat International|BD
CMB|Colombo|Bandaranaike International|LK
KTM|Kathmandu|Tribhuvan International|NP
MLE|Malé|Velana International|MV
BKK|Bangkok|Suvarnabhumi|TH
DMK|Bangkok|Don Mueang|TH
HKT|Phuket|Phuket International|TH
CNX|Chiang Mai|Chiang Mai International|TH
USM|Koh Samui|Samui Airport|TH
KUL|Kuala Lumpur|Kuala Lumpur International|MY
PEN|Penang|Penang International|MY
LGK|Langkawi|Langkawi International|MY
SIN|Singapore|Changi|SG
CGK|Jakarta|Soekarno–Hatta International|ID
DPS|Bali|Ngurah Rai International|ID
MNL|Manila|Ninoy Aquino International|PH
CEB|Cebu|Mactan–Cebu International|PH
SGN|Ho Chi Minh City|Tan Son Nhat International|VN
HAN|Hanoi|Noi Bai International|VN
DAD|Da Nang|Da Nang International|VN
PNH|Phnom Penh|Techo International|KH
REP|Siem Reap|Siem Reap–Angkor International|KH
HKG|Hong Kong|Hong Kong International|HK
MFM|Macau|Macau International|MO
PEK|Beijing|Beijing Capital|CN
PKX|Beijing|Beijing Daxing|CN
PVG|Shanghai|Pudong International|CN
CAN|Guangzhou|Baiyun International|CN
SZX|Shenzhen|Bao'an International|CN
CTU|Chengdu|Tianfu International|CN
TPE|Taipei|Taoyuan International|TW
ICN|Seoul|Incheon International|KR
GMP|Seoul|Gimpo International|KR
PUS|Busan|Gimhae International|KR
CJU|Jeju|Jeju International|KR
NRT|Tokyo|Narita International|JP
HND|Tokyo|Haneda|JP
KIX|Osaka|Kansai International|JP
NGO|Nagoya|Chubu Centrair|JP
CTS|Sapporo|New Chitose|JP
FUK|Fukuoka|Fukuoka Airport|JP
SYD|Sydney|Sydney Kingsford Smith|AU
MEL|Melbourne|Melbourne Airport|AU
BNE|Brisbane|Brisbane Airport|AU
PER|Perth|Perth Airport|AU
ADL|Adelaide|Adelaide Airport|AU
OOL|Gold Coast|Gold Coast Airport|AU
AKL|Auckland|Auckland Airport|NZ
CHC|Christchurch|Christchurch International|NZ
ZQN|Queenstown|Queenstown Airport|NZ
LHR|London|Heathrow|GB
LGW|London|Gatwick|GB
STN|London|Stansted|GB
MAN|Manchester|Manchester Airport|GB
BHX|Birmingham|Birmingham Airport|GB
EDI|Edinburgh|Edinburgh Airport|GB
GLA|Glasgow|Glasgow Airport|GB
DUB|Dublin|Dublin Airport|IE
CDG|Paris|Charles de Gaulle|FR
ORY|Paris|Orly|FR
NCE|Nice|Côte d'Azur|FR
LYS|Lyon|Lyon–Saint-Exupéry|FR
AMS|Amsterdam|Schiphol|NL
BRU|Brussels|Brussels Airport|BE
FRA|Frankfurt|Frankfurt Airport|DE
MUC|Munich|Munich Airport|DE
BER|Berlin|Berlin Brandenburg|DE
DUS|Düsseldorf|Düsseldorf Airport|DE
HAM|Hamburg|Hamburg Airport|DE
ZRH|Zurich|Zurich Airport|CH
GVA|Geneva|Geneva Airport|CH
VIE|Vienna|Vienna International|AT
PRG|Prague|Václav Havel|CZ
BUD|Budapest|Budapest Ferenc Liszt|HU
WAW|Warsaw|Warsaw Chopin|PL
KRK|Kraków|John Paul II International|PL
CPH|Copenhagen|Copenhagen Airport|DK
ARN|Stockholm|Arlanda|SE
OSL|Oslo|Oslo Gardermoen|NO
TOS|Tromsø|Tromsø Airport|NO
HEL|Helsinki|Helsinki-Vantaa|FI
RVN|Rovaniemi|Rovaniemi Airport|FI
KEF|Reykjavík|Keflavík International|IS
FCO|Rome|Fiumicino|IT
MXP|Milan|Malpensa|IT
VCE|Venice|Marco Polo|IT
NAP|Naples|Naples International|IT
MAD|Madrid|Adolfo Suárez Madrid–Barajas|ES
BCN|Barcelona|Josep Tarradellas Barcelona–El Prat|ES
AGP|Málaga|Málaga–Costa del Sol|ES
PMI|Palma de Mallorca|Palma de Mallorca Airport|ES
LIS|Lisbon|Humberto Delgado|PT
OPO|Porto|Francisco Sá Carneiro|PT
ATH|Athens|Athens International|GR
JTR|Santorini|Santorini (Thira) International|GR
JMK|Mykonos|Mykonos Airport|GR
LCA|Larnaca|Larnaca International|CY
MLA|Malta|Malta International|MT
TIV|Tivat|Tivat Airport|ME
BEG|Belgrade|Nikola Tesla|RS
SOF|Sofia|Sofia Airport|BG
OTP|Bucharest|Henri Coandă International|RO
JFK|New York|John F. Kennedy International|US
EWR|Newark|Newark Liberty International|US
IAD|Washington|Dulles International|US
BOS|Boston|Logan International|US
ORD|Chicago|O'Hare International|US
ATL|Atlanta|Hartsfield–Jackson|US
MIA|Miami|Miami International|US
MCO|Orlando|Orlando International|US
IAH|Houston|George Bush Intercontinental|US
DFW|Dallas|Dallas/Fort Worth International|US
LAX|Los Angeles|Los Angeles International|US
SFO|San Francisco|San Francisco International|US
SEA|Seattle|Seattle–Tacoma International|US
LAS|Las Vegas|Harry Reid International|US
YYZ|Toronto|Toronto Pearson|CA
YUL|Montreal|Montréal–Trudeau|CA
YVR|Vancouver|Vancouver International|CA
YYC|Calgary|Calgary International|CA
MEX|Mexico City|Benito Juárez International|MX
CUN|Cancún|Cancún International|MX
GRU|São Paulo|Guarulhos International|BR
GIG|Rio de Janeiro|Galeão International|BR
EZE|Buenos Aires|Ministro Pistarini|AR
SCL|Santiago|Arturo Merino Benítez|CL
LIM|Lima|Jorge Chávez International|PE
BOG|Bogotá|El Dorado International|CO
NBO|Nairobi|Jomo Kenyatta International|KE
ADD|Addis Ababa|Bole International|ET
JNB|Johannesburg|O. R. Tambo International|ZA
CPT|Cape Town|Cape Town International|ZA
DAR|Dar es Salaam|Julius Nyerere International|TZ
ZNZ|Zanzibar|Abeid Amani Karume International|TZ
JRO|Kilimanjaro|Kilimanjaro International|TZ
EBB|Entebbe|Entebbe International|UG
KGL|Kigali|Kigali International|RW
LOS|Lagos|Murtala Muhammed International|NG
ACC|Accra|Kotoka International|GH
CMN|Casablanca|Mohammed V International|MA
RAK|Marrakesh|Menara|MA
TUN|Tunis|Tunis–Carthage|TN
ALG|Algiers|Houari Boumediene|DZ
MRU|Mauritius|Sir Seewoosagur Ramgoolam|MU
SEZ|Mahé|Seychelles International|SC
KRT|Khartoum|Khartoum International|SD
`;

export type Airport = {
  iata: string;
  city: string;
  name: string;
  country: string;
};

export const AIRPORTS: readonly Airport[] = RAW.trim()
  .split("\n")
  .map((line) => {
    const [iata, city, name, country] = line.split("|") as [string, string, string, string];
    return { iata, city, name, country };
  });

/** Unique cities, for hotel location suggestions. */
export const CITIES: readonly { city: string; country: string }[] = Array.from(
  new Map(AIRPORTS.map((a) => [`${a.city}|${a.country}`, { city: a.city, country: a.country }])).values(),
).sort((a, b) => a.city.localeCompare(b.city, "en"));
