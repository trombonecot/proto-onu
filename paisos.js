'use strict';
// PROTOTYPE - NOT FOR PRODUCTION. The names of the countries on the map of 1956, in both languages, and who governed those
// that were not independent. One line each: code, English, Catalan, and the country that governs it.
const LANDS = Object.fromEntries(`
RHO|Rhodesia and Nyasaland|Rhodèsia i Nyasalàndia|GBR
ARAB_BR|Aden and the Gulf states|Aden i els estats del Golf|GBR
EAF_BR|British East Africa|Àfrica Oriental Britànica|GBR
AF_BR|Nigeria|Nigèria|GBR
TTO|Trinidad and Tobago|Trinitat i Tobago|GBR
TGO|Togoland|Togo|FRA
TLS|Portuguese Timor|Timor Portuguès|PRT
SWZ|Swaziland|Swazilàndia|GBR
SUR|Surinam|Surinam|NLD
SOM|Somalia|Somàlia|ITA
SOL|British Somaliland|Somalilàndia Britànica|GBR
SLB|Solomon Islands|Illes Salomó|GBR
SGP|Singapore|Singapur|GBR
FR_AOF|French West Africa|Àfrica Occidental Francesa|FRA
FR_AEF|French Equatorial Africa|Àfrica Equatorial Francesa|FRA
STP|São Tomé and Príncipe|São Tomé i Príncipe|PRT
RUU|Ruanda-Urundi|Ruanda-Urundi|BEL
PNG|Papua and New Guinea|Papua i Nova Guinea|AUS
NAM|South West Africa|Àfrica del Sud-oest|ZAF
MOZ|Mozambique|Moçambic|PRT
SAH|Spanish Sahara|Sàhara Espanyol|ESP
MUS|Mauritius|Maurici|GBR
MLT|Malta|Malta|GBR
MYS|Malaya and Borneo|Malàisia i Borneo|GBR
MDG|Madagascar|Madagascar|FRA
LSO|Basutoland|Basutolàndia|GBR
JAM|Jamaica|Jamaica|GBR
GUY|British Guiana|Guaiana Britànica|GBR
GNB|Portuguese Guinea|Guinea Portuguesa|PRT
GHA|Gold Coast|Costa d’Or|GBR
NCL|New Caledonia|Nova Caledònia|FRA
FJI|Fiji|Fiji|GBR
GNQ|Spanish Guinea|Guinea Espanyola|ESP
DJI|French Somaliland|Somàlia Francesa|FRA
CYP|Cyprus|Xipre|GBR
COD|Belgian Congo|Congo Belga|BEL
COM|Comoros|Comores|FRA
MAC|Macau|Macau|PRT
HKG|Hong Kong|Hong Kong|GBR
CPV|Cape Verde|Cap Verd|PRT
CMR|Cameroon|Camerun|FRA
BWA|Bechuanaland|Bechuanalàndia|GBR
BLZ|British Honduras|Hondures Britànica|GBR
BRB|Barbados|Barbados|GBR
BHS|Bahamas|Bahames|GBR
AGO|Angola|Angola|PRT
DZA|Algeria|Algèria|FRA
YEM|Yemen|Iemen
TUN|Tunisia|Tunísia
SYR|Syria|Síria
SUD|Sudan|Sudan
LKA|Ceylon|Ceilan
SAU|Saudi Arabia|Aràbia Saudita
NPL|Nepal|Nepal
MAR|Morocco|Marroc
LBY|Libya|Líbia
LBN|Lebanon|Líban
LBR|Liberia|Libèria
LAO|Laos|Laos
JOR|Jordan|Jordània
IRQ|Iraq|Iraq
IDN|Indonesia|Indonèsia
IND|India|Índia
EGY|Egypt|Egipte
KHM|Cambodia|Cambodja
MMR|Burma|Birmània
BTN|Bhutan|Bhutan
AFG|Afghanistan|Afganistan
VEN|Venezuela|Veneçuela
URY|Uruguay|Uruguai
CHE|Switzerland|Suïssa
SWE|Sweden|Suècia
ESP|Spain|Espanya
ZAF|South Africa|Sud-àfrica
IUG|Yugoslavia|Iugoslàvia
PER|Peru|Perú
PRY|Paraguay|Paraguai
PAN|Panama|Panamà
NIC|Nicaragua|Nicaragua
MEX|Mexico|Mèxic
ISR|Israel|Israel
GAZA|Gaza Strip|Franja de Gaza|EGY
IRL|Ireland|Irlanda
IRN|Iran|Iran
HND|Honduras|Hondures
HTI|Haiti|Haití
GTM|Guatemala|Guatemala
FIN|Finland|Finlàndia
ETI|Ethiopia|Etiòpia
SLV|El Salvador|El Salvador
ECU|Ecuador|Equador
DOM|Dominican Republic|República Dominicana
CUB|Cuba|Cuba
CRI|Costa Rica|Costa Rica
COL|Colombia|Colòmbia
CHL|Chile|Xile
BRA|Brazil|Brasil
BOL|Bolivia|Bolívia
AUT|Austria|Àustria
ARG|Argentina|Argentina
URSS|Soviet Union|Unió Soviètica
TXE|Czechoslovakia|Txecoslovàquia
ROU|Romania|Romania
POL|Poland|Polònia
PRK|North Korea|Corea del Nord
MNG|Mongolia|Mongòlia
HUN|Hungary|Hongria
CHN|People’s Republic of China|República Popular de la Xina
BGR|Bulgaria|Bulgària
ALB|Albania|Albània
RDA|East Germany|Alemanya Oriental
VNN|North Vietnam|Vietnam del Nord
PRI|Puerto Rico|Puerto Rico|USA
USA|United States|Estats Units
GBR|United Kingdom|Regne Unit
TUR|Turkey|Turquia
THA|Thailand|Tailàndia
TWN|Republic of China|República de la Xina
KOR|South Korea|Corea del Sud
PRT|Portugal|Portugal
PHL|Philippines|Filipines
PAK|Pakistan|Pakistan
NOR|Norway|Noruega
NZL|New Zealand|Nova Zelanda
NLD|Netherlands|Països Baixos
LUX|Luxembourg|Luxemburg
JPN|Japan|Japó
ITA|Italy|Itàlia
ISL|Iceland|Islàndia
GRC|Greece|Grècia
FRA|France|França
GRL|Greenland|Grenlàndia|DNK
DNK|Denmark|Dinamarca
CAN|Canada|Canadà
BEL|Belgium|Bèlgica
AUS|Australia|Austràlia
RFA|West Germany|Alemanya Occidental
VNS|South Vietnam|Vietnam del Sud
`.trim().split('\n').map(l => { const [id, en, ca, by] = l.split('|'); return [id, { en, ca, by }]; }));
// two of them become independent during the term: the month, and the name they take
const FREED = { GHA: [6, 'Ghana', 'Ghana'], MYS: [11, 'Malaya', 'Malàisia'] };
