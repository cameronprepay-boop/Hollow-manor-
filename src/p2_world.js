/* ---------- the mansion: two floors, six rooms and a landing ---------- */
// Legend: room letters are floor tiles (D dining, H hall, K kitchen, L library, A landing, N nursery, B bedroom)
// S grand staircase (hall), T top of the stairs (landing), O the open stairwell upstairs, d door, # wall, f fireplace wall
// tall furniture: p pillar, b bookcase, c wardrobe/cabinet, u panelling under the landing
// low furniture (you can see over it, but not walk through it): t dining table, i kitchen island, h four-poster bed, x toy chest, r banister, w stairwell railing
const FLOOR0=[
'#############################',
'#DDDDDDDD#HHHHHHHHH#KKKKKKKK#',
'#DDDDDDDD#HHHHHHHHH#KKKKKKcK#',
'#DDDDDDDD#HHHHHHHHH#KKKKKKcK#',
'#DDDDDDDD#HHuuuuuHH#KKKKKKKK#',
'#DDDDDDDDdHrSSSSSrH#KKKKKKKK#',
'#DDDttDDD#HrSSSSSrHdKKKKKKKK#',
'#DDDttDDD#HrSSSSSrH#KKiiiiKK#',
'fDDDttDDD#HrSSSSSrH#KKiiiiKK#',
'#DDDttDDD#HrSSSSSrH#KKiiiiKK#',
'#DDDttDDD#HHHHHHHHH#KKKKKKKK#',
'#DDDttDDDdHpHHHHHpH#KKKKKKKK#',
'#DDDDDDDD#HHHHHHHHHdKKKKKccK#',
'#DDDDDDDD#HHHHHHHHH#KKKKKccK#',
'#DDDDDDDD#HpHHHHHpH#KKKKKKKK#',
'#DDDDDDDD#HHHHHHHHH#KKKKKKKK#',
'#############################'];
const FLOOR1=[
'#############################',
'#LLLLLLLL#AAAAAAAAA#BBBBBBBB#',
'#LLLLLLLLdAAAAAAAAA#BhhhBBcB#',
'#LbbbbbLL#AAAAAAAAAdBhhhBBcB#',
'#LLLLLLkL#AAAAAAAAA#BhhhBBBB#',
'#LLLLLLLL#AATTTTTAA#BhhhBBBB#',
'#LLLLLLLL#AwOOOOOwA#BBBBBBBB#',
'#LbbbbbLLdAwOOOOOwA#BBBBBBBB#',
'fLLLLLLkL#AwOOOOOwA#BBBBBccB#',
'#LLLLLLLL#AwOOOOOwAdBBBBBBBB#',
'#LLLLLLLL#d#######d#BBBBBBBB#',
'#LbbbbbLL#NNNNNNNNN#BBBBBBBBf',
'####LLLkL#NNxxNNNNN#BBBBBBBB#',
'#ZZZ#LLLLdNNxxNNNNNdBBBBBBBB#',
'#ZZZQLLLL#NNNNNNNxN#BBBBBBBB#',
'#ZZZ#LLLL#NNNNNNNNN#BBBBBBBB#',
'#############################'];
// The Asylum: a second house with the same staircase in the middle, built for loops, shortcuts and close calls.
// Extra legend: = thin wooden partition (voices carry through it, muffled; other walls are stone and block them),
// m dumbwaiter (walk in to ride to the other floor), Q bookcase door (both open when the busts' puzzle is solved),
// e iron cot (low), P/F servants' passage. Letters are rooms (see MAPS below).
const ASY0=['#############################',
'#m=RRRRRR#HHHHHHHHH#IIIIIIII#',
'#P=RRRRRR#HHHHHHHHH#IIIIIIIc#',
'#P=RRttRR#HHHHHHHHHdIIIIIIIc#',
'#PdRRttRR#HHuuuuuHH#IIIIIIII#',
'#P=RRttRR#HrSSSSSrH#IeIIeIII#',
'#P=RRttRRdHrSSSSSrH#IeIIeIII#',
'#P=RRRRRR#HrSSSSSrH#IIIIIIII#',
'#P=RRRRRR#HrSSSSSrH#===d====#',
'#P====d==#HrSSSSSrH#GGGGGGGG#',
'#P=YYYYYY#HHHHHHHHH#GGGGGGGc#',
'#P=YYYYYY#HpHHHHHpH#GGGGGGGc#',
'#P=YYYYYYdHHHHHHHHHdGGGGGGGG#',
'#PdYYYYYY#HHHHHHHHH#GGGGGGGG#',
'#P=YYYYYY#HpHHHHHpH#GGGGGGGG#',
'#P=YYYYYY#HHHHHHHHH#GGGGGGGG#',
'#############################'];
const ASY1=['#############################',
'#m=WWWWWx#AAAAAAAAA#VVVV#NNN#',
'#F=WWWWWW#AAAAAAAAAdVeVV#NNN#',
'#F=WWWWWWdAAAAAAAAA#VeVV#NNN#',
'#FdWWWWWW#AAAAAAAAA#VVVV##d##',
'#F=WWWWWW#AATTTTTAA#VVVVVVVV#',
'#F=WWWWWW#AwOOOOOwA#VeVVeVVe#',
'#F=xWWWWW#AwOOOOOwA#VeVVeVVe#',
'#F===d===#AwOOOOOwA#VVVVVVVV#',
'#F=JJJJJJ#AwOOOOOwA#====d===#',
'#F=JkJkJk#d#######d#EEEEEEEE#',
'#FdJJJJJJ#XXXXXXXXX#EEEE#KKK#',
'#F=###JJJ#XXXXXXXXX#EEEE#KKK#',
'#F=ZZZ#JJdXXXXXXXXXdEEEEdKKK#',
'#FQZZZQJJ#XXXXXXXXX#EEEE#KKK#',
'#F=ZZZ#JJ#XXXXXXXXX#EEEE#KKK#',
'#############################'];
// The Funeral Home: the third house, built differently from the other two. No grand hall: the stairs climb inside
// a walled stairwell, with a long back corridor and two narrow passages around it, small rooms off them, a dead-end
// crematorium, and the undertaker's flat upstairs in a ring round the landing. Extra legend: j steel slab (low), y wall of cold drawers, m the body lift.
const FUN0=['#############################',
'#RRRRRRRRRRRRRRRRRRRRRRRRRRR#',
'#RRRRRRRRRRRRRRRRRRRRRRRRRRR#',
'##d####d##R#######R####d#####',
'#VVVV#WWW#R#######R#KKKKKKKK#',
'#VVVV#WWW#R#SSSSS#R#KKKKKKKK#',
'#VVVVdWWWdR#SSSSS#RdKKKKKKKK#',
'#VVVV#WWW#R#SSSSS#R#KKKKKKKK#',
'#VVVV#WWW#R#SSSSS#R#KKKKKKKK#',
'###d######d#SSSSS#d##d#######',
'#cCCCCCCc#HHHHHHHHH#yBBB#GGG#',
'#CCCCCCCC#HHHHHHHHH#yjjB#GGG#',
'#CCCCCCCCdHHHHHHHHHdyBBB#GGGf',
'#CCCCCCCC#HpHHHHHpH#yBBBdGGG#',
'#CCCCCCCC#HHHHHHHHH#BBjB#GGG#',
'#CCCCCCCC#HHHHHHHHH#mBBB#GGG#',
'#############################'];
const FUN1=['#############################',
'#LLLLLLLL#AAAAAAAAA#FFFFFFFF#',
'#LLLLLLLL#AAAAAAAAAdFFFFFFFF#',
'#LLLLLLLLdAAAAAAAAA#FFFFFFFF#',
'#LLLLLLLL#AAAAAAAAA#FFFFFFFF#',
'#LLLLLLLL#A#TTTTT#A#FFFFFFFF#',
'###d######A#OOOOO#A#####d####',
'#NNNN#UUU#A#OOOOO#A#MMMMMMMM#',
'#hhNN#UUU#A#OOOOO#A#MMMMMMMM#',
'#hhNNdUUU#A#OOOOO#A#MMMMMMMM#',
'#NNNN#UUU#d#######d#MMMMMMMM#',
'#NNNN#UUU#XXXXXXXXX##d####d##',
'#NNNN#####XXXXXXXXX#YYY#ZZZZ#',
'#NNNN#PPPdXXXXjjXXXdYYY#ZZZZ#',
'#NNNN#PPP#XXXXXXXXX#YYY#ZZZZ#',
'#NNNN#PPP#XXXXXXXXX#mYY#ZZZZ#',
'#############################'];
// The Field: the fourth map, and the first outdoors. One open level of tall feather grass under the sky,
// ringed by trees, with five standing stones (a candle burns in the hollow of each), dry-stone walls and an old well.
// It's much bigger than the houses: a 58 x 38 field inside a low wooden fence, more grass beyond it, and woods on the horizon.
// Extra legend: q standing stone, v dry-stone wall (low), z the old well (low), n the fence (low), U grass beyond the fence.
// The upper level is all solid: unused.
const FLD0=['####################################################################',
'#UUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUU#',
'#UUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUU#',
'#UUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUU#',
'#UUUnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnUUU#',
'#UUUnNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNnUUU#',
'#UUUnNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNnUUU#',
'#UUUnNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNnUUU#',
'#UUUnNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNnUUU#',
'#UUUnNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNnUUU#',
'#UUUnNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNnUUU#',
'#UUUnNNNNNNNNNqNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNqNNNNNNNNNnUUU#',
'#UUUnNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNnUUU#',
'#UUUnNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNnUUU#',
'#UUUnNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNzNNNNNNNNNNNNNNNNNNnUUU#',
'#UUUnNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNnUUU#',
'#UUUnNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWCCCCCCCCCCCCqCCCCCCCCCCCEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWPPPPPPPPPPPPPPPPPPPPPPPPEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWPPPPPPPPPPPPPPPPPPPPPPPPEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWPPPPPPPPPPPPPPPPPPPPPPPPEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWPPPPPPPPPPPPPPPPPPPPPPPPEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWqWWWWWWWWPPPPPPPPPPPPPPPPPPPPPPPPEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWPPPPPPPPPPPPPPPPPPPPPPPPEEEEEEEEqEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWPPPPPPPPPPPPPPPPPPPPPPPPEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWPPPPPPPPPPPPPPPPPPPPPPPPEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWPPPPPPPPPPPPPPPPPPPPPPPPEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWPPPPPPPPPPPPPPPPPPPPPPPPEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWPPPPPPPPPPPPPPPPPPPPPPPPEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnWWWWWWWWWWWWWWWWWPPPPPPPPPPPPPPPPPPPPPPPPEEEEEEEEEEEEEEEEEnUUU#',
'#UUUnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnUUU#',
'#UUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUU#',
'#UUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUU#',
'#UUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUU#',
'####################################################################'];
const FLD1=Array(48).fill('####################################################################');
let FW=29,OX=31; // (set per map: the Field is wider) the upstairs floor is stored to the right of the ground floor in one shared grid, but drawn directly above it
const FH=1.5; // floor-to-floor height: the stairs climb exactly this much
const REP=(a,n)=>Array(n).fill(a).flat(); // a list, n times over
const THEMES={
  hall:{n:'Grand Hall',w:['#5a2328','#7a3238'],p:'damask',f:'#4a3424',ft:0,props:['armour','armour','clock','plant','plant','candelabra','vase','chair','chair','globe','table','gramophone']},
  dining:{n:'Dining Room',w:['#3e1f3a','#583055'],p:'damask',f:'#432f20',ft:0,props:['chair','chair','chair','chair','chair','chair','candelabra','candelabra','vase','clock','plant','table','birdcage']},
  kitchen:{n:'Kitchen',w:['#7d7864','#9a9580'],p:'tile',f:'#514840',ft:2,props:['barrel','barrel','crate','crate','bucket','bucket','pot','pot','chair','chair']},
  library:{n:'Library',w:['#1f3a2a','#2d5038'],p:'stripe',f:'#3e2c1e',ft:1,props:['books','books','books','armchair','armchair','lamp','lamp','globe','chair','candelabra','clock','piano','gramophone']},
  landing:{n:'Landing',w:['#4a1e22','#62282e'],p:'damask',f:'#3a2a1c',ft:0,props:['vase','plant','clock','armour','chair','lamp','vase','mannequin']},
  nursery:{n:'Nursery',w:['#6e5c38','#8a754c'],p:'stripe',f:'#2e3a52',ft:3,props:['teddy','teddy','teddy','horse','horse','books','lamp','bucket','chair','doll','doll','birdcage']},
  study:{n:'Hidden Study',w:['#2a1712','#3c2219'],p:'stripe',f:'#2e2018',ft:1,props:['books','books','candelabra','globe'],secret:1},
  bedroom:{n:'Master Bedroom',w:['#253050','#36446c'],p:'damask',f:'#3a2b1e',ft:0,props:['armchair','lamp','lamp','vase','teddy','chair','books','plant','clock','candelabra','mannequin','doll']},
  // the Asylum
  refectory:{n:'Refectory',w:['#6a6650','#8a8468'],p:'asy',f:'#514840',ft:8,props:['chair','chair','chair','chair','chair','chair','bucket','pot','crate','trolley','stool','stool','mop']},
  dayroom:{n:'Day Room',w:['#4f5a4a','#6e7a62'],p:'asy',f:'#4a4436',ft:8,props:['chair','chair','armchair','armchair','piano','plant','clock','wheelchair','wheelchair','table','gramophone','books','lamp','stool']},
  infirmary:{n:'Infirmary',w:['#5c6a62','#7c8c80'],p:'asy',f:'#4a4a44',ft:8,props:['gurney','gurney','ivstand','ivstand','wheelchair','stool','lamp','skeleton','chair','trolley','bucket']},
  hydro:{n:'Hydrotherapy',w:['#3f5c5a','#5a807c'],p:'asy',f:'#3e4a48',ft:2,props:['bathtub','bathtub','bucket','bucket','stool','ivstand','wheelchair','mop','crate']},
  morgue:{n:'Morgue',w:['#3d4446','#56605f'],p:'asy',f:'#3a3c3a',ft:2,props:['gurney','gurney','gurney','coffin','bucket','crate','crate','lamp','stool','trolley']},
  passage:{n:'Service Passage',w:['#3a2f26','#4a3b2e'],p:'stripe',f:'#2e241a',ft:1,props:['crate','bucket','barrel','mop']},
  upperhall:{n:'Upper Hall',w:['#4f5a4a','#6e7a62'],p:'asy',f:'#4a4436',ft:8,props:['wheelchair','wheelchair','gurney','ivstand','chair','clock','trolley','mannequin','stool','plant']},
  // the children's ward is packed: so many dolls and bears that every one of them could be someone
  childward:{n:'Children\'s Ward',w:['#5e4c5a','#7a6476'],p:'stripe',f:'#3a2e2a',ft:0,props:['doll','doll','doll','doll','doll','doll','doll','doll','doll','doll','doll','teddy','teddy','teddy','teddy','teddy','teddy','teddy','teddy','teddy','teddy','teddy','horse','horse','pram','birdcage','chair','books','doll','teddy']},
  panic:{n:'Panic Room',sealed:1,w:['#3e4244','#52585a'],p:'asy',f:'#2e3032',ft:2,props:['stool','bucket','chair','crate','lamp']},
  isolation:{n:'Isolation',sealed:1,w:['#7a7260','#66604e'],p:'pad',f:'#4a4436',ft:9,props:['bucket','doll','stool']},
  wardA:{n:'North Ward',w:['#5a5f4c','#787e66'],p:'asy',f:'#4a4436',ft:8,props:['teddy','doll','chair','chair','ivstand','wheelchair','lamp','stool','bucket']},
  wardB:{n:'South Ward',w:['#57504a','#766c62'],p:'asy',f:'#4a4436',ft:8,props:['gurney','gurney','ivstand','ivstand','ivstand','wheelchair','wheelchair','trolley','stool','bucket','mannequin','chair']},
  records:{n:'Records Room',w:['#4a3d2a','#5c4c34'],p:'stripe',f:'#3a2c1e',ft:1,props:['filing','filing','filing','books','books','books','typewriter','chair','lamp','clock']},
  chapel:{n:'Chapel',w:['#3a3050','#4a3e64'],p:'damask',f:'#3a2a1c',ft:5,props:['pew','pew','pew','pew','candelabra','candelabra','vase','plant','piano']},
  cells:{n:'Padded Cells',w:['#cfc7b0','#b8af96'],p:'pad',f:'#5a5448',ft:9,props:['stool','bucket','doll','teddy','chair','mop']},
  // the Field (outdoors: no windows, no pictures, a hedge of trees for walls)
  meadow:{n:'North Meadow',sealed:1,w:['#1e3418','#2c4a22'],p:'hedge',f:'#4e6e2a',ft:11,props:REP(['haybale','haybale','rock','rock','stump','crow','sheaf','sheaf','fencepost','scarecrow','churn','wheelbarrow'],4)},
  westfield:{n:'West Field',sealed:1,w:['#1e3418','#2c4a22'],p:'hedge',f:'#4e6e2a',ft:11,props:REP(['haybale','haybale','haybale','rock','stump','stump','churn','cart','crow','sheaf','fencepost','scarecrow'],4)},
  stonecircle:{n:'Stone Circle',sealed:1,w:['#1e3418','#2c4a22'],p:'hedge',f:'#4e6e2a',ft:11,props:REP(['rock','rock','rock','crow','crow','stump','sheaf','haybale','scarecrow'],3)},
  eastfield:{n:'East Field',sealed:1,w:['#1e3418','#2c4a22'],p:'hedge',f:'#4e6e2a',ft:11,props:REP(['haybale','haybale','churn','churn','wheelbarrow','rock','stump','fencepost','sheaf','crow','cart','scarecrow'],4)},
  southtrack:{n:'Scarecrow Row',sealed:1,w:['#1e3418','#2c4a22'],p:'hedge',f:'#6a5a3a',ft:11,props:REP(['scarecrow','scarecrow','scarecrow','haybale','cart','fencepost','crow','sheaf','rock'],3)},
  outskirts:{n:'Beyond the fence',sealed:1,out:1,w:['#1e3418','#2c4a22'],p:'hedge',f:'#4e6e2a',ft:11,props:[]},
  // the Funeral Home
  chapelrest:{n:'Chapel of Rest',w:['#2a1a2e','#3a2440'],p:'damask',f:'#2e2018',ft:1,props:['pew','pew','pew','pew','casket','casket','candelabra','candelabra','wreath','wreath','lilies','lilies']},
  reception:{n:'Reception',w:['#2e2226','#40303a'],p:'damask',f:'#3a2a1c',ft:0,props:['armchair','armchair','chair','chair','chair','clock','lilies','lilies','vase','wreath','plant','table','lamp']},
  showroom:{n:'Casket Showroom',w:['#3a2a20','#4e3a2c'],p:'stripe',f:'#3e2c1e',ft:1,props:['casket','casket','casket','casket','casket','casket','casket','urn','urn','urn','urn','lilies','lamp','wreath']},
  embalming:{n:'Embalming Room',w:['#5e6a62','#7c8a80'],p:'asy',f:'#4a4a44',ft:2,props:['shroud','shroud','trolley','ivstand','ivstand','jar','jar','jar','bucket','stool','lamp','mop']},
  crematorium:{n:'Crematorium',w:['#4a3e36','#5e4e44'],p:'asy',f:'#3a3430',ft:2,props:['urn','urn','urn','urn','shroud','trolley','crate','crate','bucket','casket','mop']},
  ulanding:{n:'Upper Landing',w:['#2e2226','#40303a'],p:'damask',f:'#3a2a1c',ft:0,props:['mirror','clock','chair','lilies','mannequin','vase','lamp']},
  parlour:{n:'Undertaker\'s Parlour',w:['#3a2a22','#4e382c'],p:'damask',f:'#3a2b1e',ft:0,props:['armchair','armchair','piano','clock','gramophone','mannequin','doll','doll','lamp','books','birdcage','mirror','chair']},
  ubed:{n:'Undertaker\'s Bedroom',w:['#26283a','#343850'],p:'stripe',f:'#3a2b1e',ft:0,props:['lamp','chair','mannequin','doll','teddy','vase','clock','armchair','mirror','books']},
  bodystore:{n:'Body Store',w:['#4a4e4a','#5e625c'],p:'asy',f:'#3a3c3a',ft:2,props:['shroud','crate','bucket']},
  workshop:{n:'Coffin Workshop',w:['#4a3a28','#5e4a34'],p:'stripe',f:'#5a4630',ft:0,props:['casket','casket','casket','crate','crate','crate','barrel','bucket','stool','stool','lamp']},
  flowers:{n:'Flower Room',w:['#3a4a34','#4e6046'],p:'stripe',f:'#3e3a2e',ft:2,props:['wreath','wreath','wreath','wreath','lilies','lilies','lilies','plant','plant','vase','vase','bucket','bucket']},
  corridor:{n:'Back Corridor',w:['#241c20','#32282e'],p:'stripe',f:'#2a2018',ft:1,props:['chair','chair','lilies','clock','mirror','wreath','vase','mannequin','urn']},
  viewing:{n:'Viewing Room',w:['#2e1e30','#40284a'],p:'damask',f:'#3a2018',ft:4,props:['casket','chair','chair','chair','lilies','lilies','candelabra','wreath']},
  viewing2:{n:'Family Viewing Room',w:['#1e2430','#2a3242'],p:'damask',f:'#2a2018',ft:1,props:['casket','chair','chair','armchair','lilies','candelabra','doll','mirror']},
  bathroom:{n:'Bathroom',w:['#4e5c58','#6a7a74'],p:'tile',f:'#3a3c3a',ft:2,props:['bathtub','mirror','bucket','stool','mop','jar']},
  closet:{n:'Linen Cupboard',w:['#3a3028','#4a3e32'],p:'stripe',f:'#2e2418',ft:1,props:['shroud','crate','bucket']},
  mourning:{n:'Mourning Room',w:['#16141a','#24202a'],p:'damask',f:'#2a2018',ft:1,props:['chair','chair','chair','chair','mirror','mirror','candelabra','doll','doll','clock','mannequin','armchair','casket']},
  office:{n:'Warden\'s Office',w:['#2a1712','#3c2219'],p:'stripe',f:'#2e2018',ft:1,props:['books','books','candelabra','globe','typewriter','filing'],secret:1}
};
const ROOMS=['dining','hall','kitchen','library','landing','nursery','bedroom','study'];
const LETTER={D:'dining',H:'hall',S:'hall',K:'kitchen',L:'library',A:'landing',T:'landing',N:'nursery',B:'bedroom',Z:'study'};
// the houses. rooms: [letters, theme]; the second room must be the ground-floor hub and the fifth the upstairs hub
const OX_=31;
const MAPS={
  manor:{name:'Hollow Manor',F:[FLOOR0,FLOOR1],rooms:ROOMS.map(t=>[Object.keys(LETTER).filter(k=>LETTER[k]===t).join(''),t]),
    chand:[[14.5,12.5],[4.5,8.5],[OX_+14.5,2.5],[OX_+24,12.5]],lamp:'chand',walls:'thin',
    rugs:[[0,13,10,15,15,4],[0,3,5,6,12,5],[1,21,7,25,11,4],[1,11,1,17,3,4],[1,3,4,6,6,5]]},
  asylum:{name:'The Asylum',F:[ASY0,ASY1],
    rooms:[['R','refectory'],['HS','dayroom'],['I','infirmary'],['W','childward'],['AT','upperhall'],['J','records'],['V','wardB'],['Z','office'],['Y','hydro'],['G','morgue'],['X','chapel'],['E','cells'],['P','passage'],['F','passage'],['N','panic'],['K','isolation']],
    chand:[[14.5,12.5],[5.5,4.5],[5.5,12.5],[23.5,4],[23.5,12],[OX_+14.5,2.5],[OX_+5.5,4],[OX_+23.5,4.5],[OX_+14.5,13],[OX_+22,12.5]],lamp:'bulb',walls:'thick',
    rugs:[[1,12,11,16,15,4]],
    // candle spots, chosen to force choices: a pair deep in the cells, the busy Day Room, one only the servants' passage reaches...
    candles:{pair:[[OX_+26.5,11.5],[OX_+26.5,14.5]],always:[[14.5,2.5],[1.5,8.5]],
      other:[[7.5,6.5],[22.5,3.5],[25.5,13.5],[OX_+14.5,14.5],[OX_+5.5,5.5],[4.5,13.5],[OX_+22.5,4.5],[OX_+26.5,2.5]]}}
};
MAPS.field={name:'The Field',F:[FLD0,FLD1],outdoor:1,FW:68,spawn:[34.5,38.5],
  rooms:[['N','meadow'],['C','stonecircle'],['W','westfield'],['E','eastfield'],['P','southtrack'],['U','outskirts']],
  chand:[],lamp:'chand',walls:'thick',rugs:[[0,33,26,35,42,12]],nCandles:5,
  candles:{always:[[34.5,25.5],[15.5,11.5],[52.5,11.5],[14.5,35.5],[53.5,36.5]],pair:[],other:[]},
  altar:[34.5,22.5],exits:[[5.5,5.5],[62.5,5.5],[5.5,42.5],[62.5,42.5],[34.5,42.5]]};
MAPS.funeral={name:'The Funeral Home',F:[FUN0,FUN1],
  rooms:[['R','corridor'],['HS','reception'],['C','chapelrest'],['K','showroom'],['AT','ulanding'],['V','viewing'],['W','viewing2'],['B','embalming'],['G','crematorium'],
    ['L','parlour'],['N','ubed'],['U','bathroom'],['P','closet'],['X','workshop'],['F','flowers'],['M','mourning'],['Y','bodystore'],['Z','records']],
  chand:[[14.5,12.5],[14.5,1.5],[22,12.5],[OX_+14.5,2.5],[OX_+14.5,12],[OX_+7,9]],lamp:'bulb',walls:'thick',
  rugs:[[0,4,10,5,15,4],[0,12,11,16,14,5],[1,3,2,6,4,4],[1,22,8,25,9,5]],nCandles:5,
  candles:{always:[[26.5,14.5],[OX_+25.5,13.5]],pair:[[2.5,6.5],[7.5,5.5]],
    other:[[14.5,1.5],[4.5,14.5],[24.5,5.5],[21.5,12.5],[OX_+4.5,2.5],[OX_+2.5,12.5],[OX_+14.5,14.5],[OX_+24.5,8.5],[OX_+24.5,2.5],[OX_+7.5,9.5]]},
  faceRooms:['viewing','mourning','workshop'],
  altar:[4.5,11.5],exits:[[27.5,1.5],[26.5,14.5],[OX_+1.5,15.5],[OX_+27.5,1.5],[OX_+26.5,14.5]]};
// The Rite on the other houses: where the altar stands and where the way out can open
Object.assign(MAPS.manor,{altar:[2.5,13.5],exits:[[27.5,1.5],[OX_+26.5,15.5],[OX_+1.5,1.5],[27.5,15.5]]});
Object.assign(MAPS.asylum,{altar:[OX_+14.5,13.5],exits:[[26.5,15.5],[3.5,1.5],[OX_+5.5,1.5],[OX_+20.5,15.5]]});
// Lights Out: a carbon copy of the original manor, every light off
MAPS.dark=Object.assign({},MAPS.manor,{name:'Hollow Manor: Lights Out',dark:1});
const curMap=()=>MAPS[(typeof CFG!=='undefined'&&CFG.map)]||MAPS.manor;
const OBK=['pillar','bookcase','cabinet','panel','table','island','bed','toybox','banister','railing','pedestal','cot','slab','drawers','stone','drywall','well','fence'];
const OBCH={p:'pillar',b:'bookcase',c:'cabinet',u:'panel',t:'table',i:'island',h:'bed',x:'toybox',r:'banister',w:'railing',k:'pedestal',e:'cot',j:'slab',y:'drawers',q:'stone',v:'drywall',z:'well',n:'fence'};
const LOWH={pedestal:.55,table:.42,island:.5,bed:.55,toybox:.55,banister:.55,railing:.55,cot:.5,slab:.5,drywall:.6,well:.7,fence:.72};
const LOWTOP={cot:'#d7d9cf',slab:'#a8aca8',drywall:'#7a786e',well:'#1a1a18',fence:'#6a5236',pedestal:'#cfc8b8',table:'#e8e0d0',island:'#7a6a5a',bed:'#7a2a36',toybox:'#8a5a2e',banister:'#4a2c17',railing:'#4a2c17',stair:'#7a1f24'};
// n: name, h: height (1 = door height), s: sprite size, wall: usually stands against a wall
const PT={
  chair:{n:'chair',h:.6,s:[32,48]},armchair:{n:'armchair',h:.62,s:[48,44]},table:{n:'side table',h:.48,s:[56,36]},
  clock:{n:'grandfather clock',h:1.15,s:[26,80],wall:1},lamp:{n:'floor lamp',h:1.05,s:[24,72]},candelabra:{n:'candelabra',h:.55,s:[32,48]},
  vase:{n:'vase',h:.42,s:[24,40]},plant:{n:'potted plant',h:.75,s:[36,56]},barrel:{n:'barrel',h:.58,s:[36,44]},
  crate:{n:'crate',h:.48,s:[40,40]},bucket:{n:'bucket',h:.3,s:[28,28]},teddy:{n:'teddy bear',h:.36,s:[32,36]},
  books:{n:'pile of books',h:.3,s:[32,30]},pot:{n:'cauldron',h:.42,s:[40,36]},
  horse:{n:'rocking horse',h:.55,s:[44,40]},armour:{n:'suit of armour',h:1.15,s:[28,80],wall:1},globe:{n:'globe',h:.58,s:[32,48]},
  gramophone:{n:'gramophone',h:.6,s:[36,44]},birdcage:{n:'birdcage',h:.95,s:[28,64]},mannequin:{n:'dress form',h:1,s:[28,68]},
  doll:{n:'porcelain doll',h:.34,s:[20,30]},piano:{n:'upright piano',h:.82,s:[64,52],wall:1},
  // curiosities: odd things that turn up in the wrong rooms. A few are scattered through the house each round,
  // and the hider can become one anywhere (Q). Seekers who remember what was where can spot a fake.
  bathtub:{n:'clawfoot bathtub',h:.45,s:[64,32],cur:1},coffin:{n:'coffin',h:1.12,s:[30,76],cur:1,wall:1},harp:{n:'harp',h:1,s:[36,68],cur:1},
  skeleton:{n:'skeleton',h:1.05,s:[30,74],cur:1},pram:{n:'old pram',h:.6,s:[44,40],cur:1},
  // the Asylum's own furniture
  wheelchair:{n:'wheelchair',h:.62,s:[44,44]},gurney:{n:'gurney',h:.5,s:[62,34]},ivstand:{n:'drip stand',h:1,s:[24,70]},
  filing:{n:'filing cabinet',h:.82,s:[30,56],wall:1},stool:{n:'stool',h:.32,s:[24,28]},typewriter:{n:'typewriter',h:.22,s:[30,22]},
  pew:{n:'pew',h:.5,s:[64,36]},trolley:{n:'trolley',h:.55,s:[44,40]},mop:{n:'mop and bucket',h:.72,s:[28,54]},
  // the Funeral Home's
  casket:{n:'casket',h:.6,s:[64,36]},shroud:{n:'body under a sheet',h:.5,s:[64,30]},urn:{n:'urn',h:.36,s:[22,32]},wreath:{n:'funeral wreath',h:.9,s:[36,60]},
  haybale:{n:'hay bale',h:.62,s:[56,40]},scarecrow:{n:'scarecrow',h:1.3,s:[44,92]},rock:{n:'rock',h:.42,s:[44,30]},stump:{n:'tree stump',h:.4,s:[40,30]},
  crow:{n:'dead crow',h:.18,s:[30,18]},churn:{n:'milk churn',h:.5,s:[22,40]},cart:{n:'broken cart',h:.62,s:[62,42]},fencepost:{n:'fence post',h:.8,s:[16,52]},
  wheelbarrow:{n:'wheelbarrow',h:.45,s:[50,30]},sheaf:{n:'wheat sheaf',h:.7,s:[30,48]},
  lilies:{n:'vase of lilies',h:.62,s:[28,48]},mirror:{n:'covered mirror',h:1,s:[30,62],wall:1},jar:{n:'specimen jars',h:.3,s:[30,28]}
};
const CURIO=Object.keys(PT).filter(k=>PT[k].cur);
const isUp=x=>x>=OX;
// candles lit so far (the study's black candle counts as two)
const litCount=()=>M&&M.candles?M.candles.reduce((n,c)=>n+(c.lit?c.w||1:0),0):0;
const isSecretTile=i=>M&&!M.secretOpen&&(i===M.secret||(M.secrets&&M.secrets.includes(i))||(M.room[i]>=0&&THEMES[M.rooms[M.room[i]].t].secret));
// solving the puzzle: the bookcase swings away and the study joins the house
function openSecret(m){if(!m||m.secretOpen||m.secret<0)return;const st=m.rooms.find(r=>THEMES[r.t].secret);
  for(const i of (m.secrets||[m.secret])){m.g[i]=0;m.ob[i]=0;m.ft[i]=st?THEMES[st.t].ft:1;doorAt[i]=m.doors.findIndex(d=>d.secret&&d.y*m.W+d.x===i);}
  m.secretOpen=true;m.ver=(m.ver||0)+1;buildLight(m);}
// height of the stair tread at row y (12 steps of a third of a tile each, rising from y=10 up to the landing at y=6)
const stairH=y=>y>=10?0:y<6?FH:Math.ceil((10-y)*3-1e-6)*FH/12;
const roomLabel=ri=>{const r=M&&M.rooms[ri];return r?(M.outdoor?THEMES[r.t].n:`${r.fl?'Upstairs':'Downstairs'} · ${THEMES[r.t].n}`):'';};
// the fixed layout: identical on every device, so only the furniture has to be sent over the network
function buildMansion(){
  {const mp=curMap();FW=mp.FW||29;OX=FW+2;} // each map's own width; the upper level sits just to its right
  const W=OX+FW,H=curMap().F[0].length,N=W*H;
  let secret=-1;const busts=[];
  const g=new Uint8Array(N).fill(1),ob=new Uint8Array(N),room=new Int8Array(N).fill(-1),ft=new Uint8Array(N),sp=new Uint8Array(N),lowH=new Float32Array(N),stair=new Uint8Array(N),hole=new Uint8Array(N),doors=[];
  const MP=curMap(),RI={};MP.rooms.forEach(([ls,t],ri)=>{for(const l of ls)RI[l]=ri;});
  const secrets=[],lifts=[];
  MP.F.forEach((rows,fl)=>rows.forEach((row,y)=>[...row].forEach((ch,lx)=>{
    const x=lx+(fl?OX:0),i=y*W+x;
    if(RI[ch]!=null){const t=MP.rooms[RI[ch]][1];g[i]=0;room[i]=RI[ch];ft[i]=THEMES[t].ft;
      if(ch==='S'){lowH[i]=stairH(y+0.01);ft[i]=6;stair[i]=1;}}
    else if(ch==='O'){g[i]=0;hole[i]=1;ft[i]=7;}
    else if(ch==='d'){g[i]=0;doors.push({x,y});}
    else if(ch==='m'){g[i]=0;ft[i]=10;lifts.push(i);}
    else if(ch==='='){sp[i]=4;} // a thin wooden partition
    else if(ch==='Q'){ob[i]=OBK.indexOf('bookcase')+1;if(secret<0)secret=i;secrets.push(i);doors.push({x,y,secret:1});} // a secret bookcase door: a wall until the puzzle is solved
    else if(OBCH[ch]){ob[i]=OBK.indexOf(OBCH[ch])+1;const k=OBCH[ch];if(LOWH[k])lowH[i]=LOWH[k];
      if(k==='banister')lowH[i]=Math.min(FH,stairH(y)+0.5);} // the banister climbs with the stairs
    else if(ch==='f')sp[i]=1;
  })));
  // low furniture and railings belong to the room around them (for the map and wallpaper)
  for(const i of lifts)for(const n of [i+W,i-W,i+1,i-1])if(room[n]>=0){room[i]=room[n];break;}
  for(let i=0;i<N;i++)if(ob[i]&&room[i]<0){for(const n of [i+1,i-1,i+W,i-W])if(room[n]>=0&&!ob[n]){room[i]=room[n];break;}if(room[i]<0)for(const n of [i+1,i-1,i+W,i-W])if(room[n]>=0){room[i]=room[n];break;}}
  if(ft)for(let i=0;i<N;i++)if(ob[i]&&ft[i]===0&&room[i]>=0)ft[i]=THEMES[MP.rooms[room[i]][1]].ft;
  // rugs
  const rug=(fl,x0,y0,x1,y1,k)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*W+x+(fl?OX:0);if(!g[i]||ob[i])ft[i]=k;}};
  for(const r of MP.rugs)rug(...r);
  // windows on outside walls, paintings on inside ones
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!g[i]||ob[i]||sp[i])continue;
    const lx=isUp(x)?x-OX:x;if(lx<0||lx>=FW)continue;
    const nextTo=[i+1,i-1,i+W,i-W].some(n=>n>=0&&n<N&&room[n]>=0&&!g[n]);if(!nextTo)continue;
    if([i+1,i-1,i+W,i-W].some(n=>n>=0&&n<N&&room[n]>=0&&!g[n]&&THEMES[MP.rooms[room[n]][1]].sealed))continue; // sealed rooms: no windows, no pictures
    const outer=lx===0||lx===FW-1||y===0||y===H-1;
    if(outer&&(x*3+y*7)%5===1)sp[i]=2;else if(!outer&&(x*7+y*13)%9===0)sp[i]=3;else if(outer&&(x*5+y*11)%13===4)sp[i]=3;}
  const rooms=MP.rooms.map(([ls,t],ri)=>{let sx=0,sy=0,n=0;for(let i=0;i<N;i++)if(room[i]===ri&&!g[i]){sx+=i%W+.5;sy+=Math.floor(i/W)+.5;n++;}
    return {t,fl:n&&isUp(sx/n)?1:0,x:Math.round(sx/n*10)/10,y:Math.round(sy/n*10)/10,n};});
  // chandeliers (or bare bulbs): [x,y] in grid coordinates
  const chand=MP.chand;
  // dumbwaiters: walking into one takes you to the same spot on the other floor, stepping out beside it
  const links=new Map();
  for(const i of lifts){const x=i%W,y=Math.floor(i/W),j=y*W+(isUp(x)?x-OX:x+OX);if(!lifts.includes(j))continue;
    const out=[j+W,j-W,j+1,j-1].find(n=>!g[n]&&!lifts.includes(n)&&!hole[n]&&!stair[n]);if(out!=null)links.set(i,out);}
  for(let i=0;i<N;i++)if(ob[i]===OBK.indexOf('pedestal')+1)busts.push([i%W+.5,Math.floor(i/W)+.5]);
  return {W,H,OX,g,ob,room,ft,sp,lowH,stair,hole,doors,rooms,chand,secret,secrets,busts,links,lifts,map:CFG.map||'manor',lamp:MP.lamp,walls:MP.walls,outdoor:!!MP.outdoor,spawn:MP.spawn?{x:MP.spawn[0],y:MP.spawn[1]}:{x:14.5,y:13.5}};
}
// furniture is shuffled every round by the host
function placeProps(m){
  const W=m.W,N=W*m.H,isDoor=new Uint8Array(N);m.doors.forEach(d=>isDoor[d.y*W+d.x]=1);
  const near=(i,r)=>{const x=i%W,y=Math.floor(i/W);for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const j=(y+dy)*W+x+dx;if(j>=0&&j<N&&isDoor[j])return true;}return false;};
  const props=[],slots=[];
  m.rooms.forEach((r,ri)=>{
    const wallT=[],midT=[];
    for(let i=0;i<N;i++){if(m.room[i]!==ri||m.g[i]||m.lowH[i]||near(i,1))continue;
      const x=i%W,y=Math.floor(i/W),lx=isUp(x)?x-OX:x;
      if(Math.hypot(x+.5-m.spawn.x,y+.5-m.spawn.y)<2.2)continue;
      if(lx>=10&&lx<=18&&y>=4&&y<=5)continue; // keep the top and bottom of the stairs clear
      if(!isUp(x)&&(lx===10||lx===18)&&y<=9)continue; // walkways beside the staircase
      const wd=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>m.g[(y+dy)*W+x+dx]&&!isDoor[(y+dy)*W+x+dx]&&!m.lowH[(y+dy)*W+x+dx]);
      (wd.length?wallT:midT).push({x,y,wd});}
    shuffle(wallT);shuffle(midT);const used=new Set();slots[ri]={wallT,midT,used};
    for(const k of THEMES[r.t].props){
      const src=(PT[k].wall||Math.random()<.65)?wallT:midT,alt=src===wallT?midT:wallT;
      const tile=src.find(t=>!used.has(t.y*W+t.x))||alt.find(t=>!used.has(t.y*W+t.x));if(!tile)break;
      used.add(tile.y*W+tile.x);let px=tile.x+.5,py=tile.y+.5;if(tile.wd.length){px+=tile.wd[0][0]*.2;py+=tile.wd[0][1]*.2;}
      props.push({k,x:Math.round((px+(Math.random()-.5)*.14)*100)/100,y:Math.round((py+(Math.random()-.5)*.14)*100)/100});
    }
  });
  // a few curiosities, each in a random room where it doesn't belong
  const open=m.rooms.map((r,ri)=>ri).filter(ri=>!THEMES[m.rooms[ri].t].secret&&slots[ri]);
  for(const k of (m.outdoor?[]:shuffle(CURIO.slice()).slice(0,CFG.curiosities))){ // no bathtubs in the field
    const ri=open[Math.random()*open.length|0],sl=slots[ri];
    const tile=(PT[k].wall?sl.wallT:sl.midT).find(t=>!sl.used.has(t.y*W+t.x))||sl.wallT.concat(sl.midT).find(t=>!sl.used.has(t.y*W+t.x));if(!tile)continue;
    sl.used.add(tile.y*W+tile.x);let px=tile.x+.5,py=tile.y+.5;if(tile.wd.length){px+=tile.wd[0][0]*.2;py+=tile.wd[0][1]*.2;}
    props.push({k,x:Math.round(px*100)/100,y:Math.round(py*100)/100});
  }
  return props;
}
let M=null,doorAt=null,doorClosed=[];
// five candles, one each in five different rooms, on open floor away from the spawn, stairs and doorways
function placeCandles(m){
  // a house with designed candle spots: always the busy hub and the hidden passage, often the pair in the dead end
  const MP=curMap();
  if(MP.candles){const C=MP.candles,out=C.always.map(c=>c.slice());
    if(Math.random()<0.35)out.push(...C.pair.map(c=>c.slice()));
    const nc=MP.nCandles||CFG.candles;for(const c of shuffle(C.other.slice().concat(out.length<4?[C.pair[0]]:[]))){if(out.length>=nc)break;out.push(c.slice());}
    const si=m.rooms.findIndex(r=>THEMES[r.t].secret),st=[],taken=new Set(m.props.map(p=>Math.floor(p.y)*m.W+Math.floor(p.x)));
    if(si>=0)for(let i=0;i<m.W*m.H;i++)if(m.room[i]===si&&!m.g[i]&&!taken.has(i))st.push([i%m.W+.5,Math.floor(i/m.W)+.5,2]); // no hidden room, no black candle
    if(st.length)out.push(st[Math.random()*st.length|0]);
    return out;}
  const W=m.W,N=W*m.H,isDoor=new Uint8Array(N);m.doors.forEach(d=>isDoor[d.y*W+d.x]=1);
  const taken=new Set(m.props.map(p=>Math.floor(p.y)*W+Math.floor(p.x)));
  const rooms=shuffle(m.rooms.map((r,i)=>i).filter(i=>!THEMES[m.rooms[i].t].secret)).slice(0,CFG.candles),out=[];
  for(const ri of rooms){const c=[];
    for(let i=0;i<N;i++){if(m.room[i]!==ri||m.g[i]||m.lowH[i]||m.hole[i]||m.stair[i]||taken.has(i))continue;const x=i%W,y=Math.floor(i/W);
      let bad=false;for(let dy=-1;dy<=1&&!bad;dy++)for(let dx=-1;dx<=1;dx++){const j=(y+dy)*W+x+dx;if(j>=0&&j<N&&isDoor[j])bad=true;}
      if(bad||Math.hypot(x+.5-m.spawn.x,y+.5-m.spawn.y)<4)continue;const lx=isUp(x)?x-OX:x;if(lx>=10&&lx<=18&&y>=4&&y<=10)continue;c.push([x+.5,y+.5]);}
    if(c.length)out.push(c[Math.random()*c.length|0]);}
  // the hidden study holds a black candle that counts double
  const si=m.rooms.findIndex(r=>THEMES[r.t].secret),st=[];
  if(si>=0)for(let i=0;i<N;i++)if(m.room[i]===si&&!m.g[i]&&!taken.has(i))st.push([i%W+.5,Math.floor(i/W)+.5,2]);
  if(st.length)out.push(st[Math.random()*st.length|0]);
  return out;
}
function setMaze(props,candles){
  const m=buildMansion();m.props=props;m.candles=(candles||[]).map(([x,y,w])=>({x,y,lit:0,w:w||1}));m.secretOpen=false;m.ver=0;M=m;
  doorAt=new Int16Array(m.W*m.H).fill(-1);m.doors.forEach((d,i)=>doorAt[d.y*m.W+d.x]=i);doorClosed=m.doors.map(()=>false);
  buildLight(m);buildRails(m);
}
const solid=(tx,ty)=>{if(tx<0||ty<0||tx>=M.W||ty>=M.H)return true;const i=ty*M.W+tx;if(M.g[i])return true;const d=doorAt[i];return d>=0&&doorClosed[d];};
// for line of sight: low furniture and banisters do not block it
const solidSight=(tx,ty)=>{if(tx<0||ty<0||tx>=M.W||ty>=M.H)return true;const i=ty*M.W+tx;if(M.g[i])return !M.lowH[i];const d=doorAt[i];return d>=0&&doorClosed[d];};
// banisters and railings are drawn as a thin rail on the stairwell side of their tile: only that rail is solid
let RAIL=null;
function buildRails(m){RAIL=new Map();const W=m.W;
  for(let i=0;i<W*m.H;i++){if(!m.g[i]||!m.lowH[i]||!m.ob[i])continue;const k=OBK[m.ob[i]-1];if(k!=='banister'&&k!=='railing')continue;
    const x=i%W,y=Math.floor(i/W),up=isUp(x),X=up?x-OX:x,bx=[];
    for(const dx of [1,-1]){const jg=y*W+X+dx;if(m.stair[jg]||(up&&m.hole[jg+OX])||(up&&m.hole[i+dx])){const ex=x+.5+dx*.45;bx.push([ex-.07,ex+.07]);}}
    if(bx.length)RAIL.set(i,bx);}}
function canOccupy(x,y,r){
  for(let ty=Math.floor(y-r);ty<=Math.floor(y+r);ty++)for(let tx=Math.floor(x-r);tx<=Math.floor(x+r);tx++)if(solid(tx,ty)){
    const b=RAIL&&tx>=0&&ty>=0&&tx<M.W&&ty<M.H?RAIL.get(ty*M.W+tx):null;if(!b)return false;
    for(const [a,c] of b)if(x+r>a&&x-r<c)return false;}
  return true;
}
function moveEnt(e,dx,dy){if(dx&&canOccupy(e.x+dx,e.y,CFG.R))e.x+=dx;if(dy&&canOccupy(e.x,e.y+dy,CFG.R))e.y+=dy;}
function castRay(ox,oy,ang,max){
  const dx=Math.cos(ang)||1e-9,dy=Math.sin(ang)||1e-9;let tx=Math.floor(ox),ty=Math.floor(oy);
  const stx=dx>0?1:-1,sty=dy>0?1:-1,tdx=Math.abs(1/dx),tdy=Math.abs(1/dy);
  let sx=(dx>0?tx+1-ox:ox-tx)*tdx,sy=(dy>0?ty+1-oy:oy-ty)*tdy,d=0;
  for(let k=0;k<80;k++){
    if(sx<sy){d=sx;sx+=tdx;tx+=stx;}else{d=sy;sy+=tdy;ty+=sty;}
    if(d>=max)return max;
    if(solidSight(tx,ty))return d;
  }
  return max;
}
const angDiff=(a,b)=>Math.abs(((a-b)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI);
const rangeAt=(ang,a)=>angDiff(ang,a)<=0.55?CFG.torch:CFG.amb;
function visPoly(x,y,a,n=200){
  const pts=[];
  for(let i=0;i<n;i++){const ang=a-Math.PI+i/n*Math.PI*2,r=rangeAt(ang,a),hit=castRay(x,y,ang,r);pts.push([ang,hit<r?Math.min(r,hit+0.3):r]);}
  return pts;
}
// how high your feet are, in absolute terms (0 = ground floor, FH = upstairs)
const inWell=(x,y)=>!(M&&M.outdoor)&&x>=12&&x<17&&y>=5&&y<10;
const ezAt=(x,y)=>{if(isUp(x))return FH;if(!inWell(x,y))return 0;const r=Math.max(0,Math.min(1,(10-y)/4));return Math.min(FH,r*FH+Math.min(1,(10-y)*3)*FH/24);};
const toGround=x=>isUp(x)?x-OX:x;
// the staircase is one continuous climb. Near the top, where the stairs meet the landing,
// your position simply switches from the ground-floor grid to the upstairs grid (same spot, same height)
let LIFTT=0,LIFTIN=false;
function stairJump(P){
  // a dumbwaiter: step into it and you ride to the other floor, stepping out beside it
  // (after a ride you have to step away before it will take you again, or holding forward would bounce you straight back)
  if(M&&M.links&&M.links.size){const i=tileOf(P.x,P.y),to=M.links.get(i),me=P===PRED,last=me?LIFTT:P.lt||0,was=me?LIFTIN:P.li;
    if(me)LIFTIN=to!=null;else P.li=to!=null; // only stepping into it starts a ride, never standing in it
    if(to!=null&&!was&&now()-last>1.8){P.x=to%M.W+.5;P.y=Math.floor(to/M.W)+.5;if(me)LIFTT=now();else P.lt=now();return 'lift';}}
  if(M&&M.outdoor)return false; // no stairs outdoors
  if(!isUp(P.x)&&P.x>=12&&P.x<17&&P.y>=5&&P.y<6){P.x+=OX;return 'up';} // only from the top of the stairs, never from the hall behind them
  if(isUp(P.x)&&P.x>=OX+12&&P.x<OX+17&&P.y>=6&&P.y<10){P.x-=OX;return 'down';}
  return null;
}
// distance between two positions that knows the stair top is one place stored twice (ground grid / upstairs grid)
const nearWell=p=>{if(M&&M.outdoor)return false;const x=toGround(p.x);return x>=11.4&&x<17.6&&p.y>=4.8&&p.y<7.4;};
const nearLift=p=>!!(M&&M.lifts&&M.lifts.some(i=>Math.hypot(toGround(i%M.W+.5)-toGround(p.x),Math.floor(i/M.W)+.5-p.y)<2.2));
const flatDist=(a,b)=>isUp(a.x)===isUp(b.x)?Math.hypot(a.x-b.x,a.y-b.y):((nearWell(a)&&nearWell(b))||(nearLift(a)&&nearLift(b))?Math.hypot(toGround(a.x)-toGround(b.x),a.y-b.y):1e9);
const inArrival=(x,y)=>!(M&&M.outdoor)&&(x>=OX+11.6&&x<OX+17.4&&y>=5.2&&y<6.05)||(x>=11.6&&x<17.4&&y>=5.95&&y<6.8);
// 3D distance (people on the stairs and on the landing can be right next to each other)
const dist3=(a,b)=>Math.hypot(toGround(a.x)-toGround(b.x),a.y-b.y,(ezAt(a.x,a.y)-ezAt(b.x,b.y))*1.6);
// path-finding that knows about the staircase
function bfsPath(a,b){
  const W=M.W,N=W*M.H,prev=new Int32Array(N).fill(-1),q=[a];prev[a]=a;
  const link=i=>{const x=i%W,y=Math.floor(i/W);if(!M.outdoor&&y===5&&x>=12&&x<17)return i+OX;if(y===5&&x>=OX+12&&x<OX+17)return i-OX;const l=M.links&&M.links.get(i);return l!=null?l:-1;};
  for(let k=0;k<q.length;k++){const c=q[k];if(c===b)break;
    for(const n of [c+1,c-1,c+W,c-W,link(c)])if(n>=0&&n<N&&!M.g[n]&&!M.hole[n]&&prev[n]<0){prev[n]=c;q.push(n);}}
  if(prev[b]<0)return null;const out=[];for(let c=b;;c=prev[c]){out.push([c%W+.5,Math.floor(c/W)+.5]);if(c===a)break;}return out.reverse();
}
const tileOf=(x,y)=>Math.floor(y)*M.W+Math.floor(x);
function walkDist(a,b){const p=bfsPath(tileOf(a.x,a.y),tileOf(b.x,b.y));return p?p.length-1:-1;}
function roomAt(x,y){const i=tileOf(x,y);let r=M.room[i];if(r<0)for(const n of [i+1,i-1,i+M.W,i-M.W])if(M.room[n]>=0){r=M.room[n];break;}return r;}
// light map: chandeliers, lamps, candelabras, fireplaces and moonlit windows
function buildLight(m){
  const W=m.W,lm=new Float32Array(W*m.H),src=[];
  const dk=!!(MAPS[m.map]&&MAPS[m.map].dark); // Lights Out: lamps, chandeliers, fires and windows all dark; only the candles burn
  if(!dk){m.props.forEach(p=>{if(p.k==='lamp'||p.k==='candelabra')src.push([p.x,p.y,3.4,.8]);});
  m.chand.forEach(([x,y])=>src.push([x,y,6,.85]));}
  (m.candles||[]).forEach(c=>{if(!c.lit)src.push(dk?[c.x,c.y,2.3,.42]:[c.x,c.y,3.2,.8]);}); // Lights Out: candles give a smaller, dimmer pool // burning candles light their rooms; snuffed ones leave them dark
  for(let i=0;i<W*m.H;i++){if(!m.sp[i]||dk)continue;const x=i%W,y=Math.floor(i/W);
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const j=(y+dy)*W+x+dx;if(j>=0&&j<W*m.H&&!m.g[j]){
      if(m.sp[i]===1)src.push([x+.5+dx*.9,y+.5+dy*.9,4.5,.95]);else if(m.sp[i]===2)src.push([x+.5+dx*.7,y+.5+dy*.7,2.2,.32]);}}}
  for(let y=0;y<m.H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(m.g[i]&&!m.lowH[i])continue;let v=0;
    for(const [sx,sy,r,I] of src){if(isUp(sx)!==isUp(x+.5))continue;const d=Math.hypot(x+.5-sx,y+.5-sy);if(d>=r)continue;const l=I*Math.pow(1-d/r,0.7);if(l<=v)continue;
      if(d<0.6||castRay(sx,sy,Math.atan2(y+.5-sy,x+.5-sx),d)>=d-0.3)v=l;}
    lm[i]=v;}
  m.lm=lm;
}

/* ---------- the Phantom (Phantom mode's seeker) ----------
   It moves freely in three dimensions. pz is the height it clings at: the floor (it crawls), the ceiling (it hangs
   and crawls upside down), a wall, or anywhere in the air (a great drifting shadow). It can pass through walls and,
   by pushing on for a moment, through the floor or ceiling to the other storey. Inside a wall or floor it sees nothing. */
const PH={crawl:3.3,fly:4.6,vz:2.6,phase:0.7,hold:0.4};
const phFloor=(x,y)=>ezAt(x,y);
const phCeil=x=>(isUp(x)?FH:0)+FH;
function phState(x,y,pz,phasing){
  const tx=Math.floor(x),ty=Math.floor(y);
  if(phasing||tx<0||ty<0||tx>=M.W||ty>=M.H)return 'in';
  const i=ty*M.W+tx;
  if(M.g[i]&&!M.hole[i])return 'in';
  if(pz<=phFloor(x,y)+0.03)return 'floor';
  if(pz>=phCeil(x)-0.03)return 'ceil';
  const fx=x-tx,fy=y-ty,w=0.42;
  if((fx<w&&solid(tx-1,ty))||(fx>1-w&&solid(tx+1,ty))||(fy<w&&solid(tx,ty-1))||(fy>1-w&&solid(tx,ty+1)))return 'wall';
  return 'air';
}
// keep it inside the house
function phClamp(P){
  const up=isUp(P.x),x0=(up?OX:0)+0.3,x1=(up?OX:0)+FW-0.3;
  P.x=Math.max(x0,Math.min(x1,P.x));P.y=Math.max(0.3,Math.min(M.H-0.3,P.y));
}
const isPhantomMode=()=>CFG.mode==='phantom';
