'use strict';
// IDs are permanent save identifiers. Do not reuse a retired ID.
const BrowsardryTowns = [
  {
    "id": 0,
    "name": "辺境の街 リンド",
    "region": "LYND · THE BORDER TOWN",
    "image": "./assets/scenery/lynd.png",
    "travelImage": "./assets/scenery/travel.png",
    "innCost": 12,
    "potionCost": 18,
    "routes": [
      {
        "town": 1,
        "cost": 20
      },
      {
        "town": 2,
        "cost": 45
      }
    ],
    "facilities": {
      "tavern": {
        "image": "./assets/scenery/tavern.png",
        "name": "酒場「灰の灯」",
        "endingGuest": {
          "id": "lynd-roan", "name": "ロアン", "role": "老練な冒険者",
          "image": "./assets/characters/lynd-roan.png",
          "dialoguePageSize": 2,
          "dialogue": [
            "ノエルの歌を聞いたよ。墓守の騎士を鎮め、王都と聖都の迷宮を踏破した冒険者ってのは君のことだろう？",
            "私も若い頃は、まだ見ぬ土地に憧れて、いくつもの山を越えたものさ。今でも、地図の余白を見ると胸が躍るよ。",
            "北の峠を越えれば、君の知らない世界が広がっている。どんな出会いがあり、どんな冒険が待っているのか……それは行ってみなければ分からない。",
            "それを君自身の眼で確かめてみるといい。新たな冒険に旅立つ気はあるかい？"
          ],
          "ending": {
            "title": "果てのない冒険",
            "image": "./assets/scenery/ending-lynd.png",
            "decline": "そうか。旅立つ日は自分で決めるものさ。今夜は暖炉のそばでゆっくり休むといい。",
            "pages": [
              ["翌朝、夜明け前のリンドを旅立つひとりの冒険者がいた。","その眼に、もはや迷いの色はなかった。"],
              ["あなたが振り返ると、「灰の灯」の窓にはまだ明かりがともっていた。"],
              ["北の峠を越えると、眼前には見知らぬ山々と果てしない大地が広がっていた。","あなたは朝日に照らされた道を歩き始めた。"],
              ["かくして、あなたは果てのない冒険へと旅立った。","その名がやがて世界各地で語られるようになるのは、また別の物語である。"]
            ]
          }
        },
        "guests": [
          {
            "id": "lynd-garrick", "name": "ガリック", "role": "辺境の老狩人",
            "dialoguePageSize": 2,
            "afterBossDialogue": ["墓守の騎士を倒してくれたんだな。夜ごと墓地から響いていた鎧の音が、ぴたりとやんだよ。", "森の様子も、また見に行けそうだ。今夜は狩りの昔話でも聞いていってくれ。お前さんの一杯は、わしが持とう。"],
            "image": "./assets/characters/lynd-garrick.png",
            "dialogue": ["この辺りの森は、若い頃から歩いてきた。だが灰の霧が出てからは、獣さえ街道へ逃げてくる。", "霧は灰の地下墓地から流れてくるんだ。地下7階の墓守の騎士を倒せば、この街にも静かな夜が戻るだろう。", "迷宮へ潜るなら、魔法の鉱石も探すといい。旅人の話では、どこの迷宮にも各階に一つずつ眠っているそうだ。", "持ち帰って武器屋の親父に加工代と一緒に渡せば、武器を鍛えてくれるぞ。", "それと、魔物も獣と同じで、恐ろしい相手には身を隠すものだ。同じ階で何匹も討ち取れば、お前さんを恐れて姿を見せるものも減ってゆくだろう。だが、油断はするなよ。迷宮の外へ出れば、隠れていた連中も安心して、またうろつき始めるからな。"]
          },
          {
            "id": "lynd-lina", "name": "リナ", "role": "森の薬草摘み",
            "afterBossDialogue": ["お帰りなさい！ 墓守の騎士を倒したって、街じゅうで噂になっているわ。無事に顔を見せてくれて、本当に嬉しい。", "今日は森の入口で薬草を摘めたの。まだ奥へは慎重に行くけれど、こうして少しずつ暮らしを取り戻せるのね。あなたも宿でゆっくり休んでね。"],
            "image": "./assets/characters/lynd-lina.png",
            "dialogue": ["お帰りなさい、と言える相手が増えると嬉しいの。迷宮へ行くなら、薬の用意を忘れないでね。", "戦いの最中でも、防御すればMPを3までは回復できるわ。疲れたら宿でゆっくり休んでね。"]
          },
          {
            "id": "lynd-noel", "name": "ノエル", "role": "旅の吟遊詩人",
            "dialoguePageSize": 2,
            "afterBossDialogue": ["墓守の騎士を鎮めた旅人の歌ができたよ。この酒場で歌うと、みんな自分のことのように喜んでくれるんだ。", "君がこの街に残した足跡を、僕は歌にして運ぼう。次の旅に出る日も、ここでひと息つく日も、君を迎える歌があるよ。"],
            "image": "./assets/characters/lynd-noel.png",
            "dialogue": ["旅の歌には、三つの街と三人の迷宮の主が出てくる。今は歌の結末を書き直してくれる人を探しているんだ。", "赤い王旗の都ミレア、その先には巡礼者の集う聖都ヴァルド。各地の迷宮の主を倒して平穏を取り戻す、それが君の旅の目的になるだろう。", "けれど、聖都の灰の祭司王に挑むのは最後になるね。リンドの墓守の騎士と、王都の誓約の摂政。この二人を倒して初めて、聖都の祭壇の封印が解けるという。君が二つの地を巡った先で、歌の結末も見えてくるはずさ。"]
          }
        ],
        "info": [
          "暖炉の火が揺れる酒場だ。客に話しかけてみよう。"
        ]
      },
      "smith": {
        "image": "./assets/scenery/smith.png",
        "name": "武器屋「鉄の枝」",
        "owner": {
          "id": "lynd-smith",
          "name": "バルト",
          "role": "武器屋の主人",
          "image": "./assets/characters/lynd-smith.png",
          "offers": {
            "weapon": [
              "武器を1段階強化するよ。費用は{cost}だ。",
              "効果は{effect}。強化するかい？"
            ],
            "armor": [
              "防具を1段階強化するよ。費用は{cost}だ。",
              "効果は{effect}。強化するかい？"
            ]
          }
        },
        "info": [
          "持ち帰った魔法の鉱石1個で、武器か防具を1段階強化する。加工代は強化する装備の段階に応じて上がる。"
        ]
      },
      "pharmacy": {
        "image": "./assets/scenery/pharmacy.png",
        "name": "薬屋「白葉堂」",
        "owner": {
          "id": "lynd-pharmacist",
          "name": "エマ",
          "role": "薬屋の主人",
          "image": "./assets/characters/lynd-pharmacist.png",
          "offers": {
            "buy": [
              "回復薬は1個{cost}だよ。使うとHPが28回復する。",
              "今は{count}個持っているね。1個買うかい？"
            ]
          }
        },
        "info": [
          "回復薬はHPを28回復する。探索と戦闘の両方で使える。"
        ]
      },
      "inn": {
        "image": "./assets/scenery/inn.png",
        "work": {
          "goldBelow": 12,
          "reward": 20,
          "offer": ["なんだ、宿代もないのか。しょうがないな。宿の仕事を手伝ってくれるなら、20G渡すよ。", "働きますか？"],
          "result": "よく働いてくれたな。助かったよ。ほら、これを取っておいてくれ。"
        },
        "name": "宿屋「旅鳥の羽」",
        "owner": {
          "id": "lynd-innkeeper",
          "name": "ハンス",
          "role": "宿屋の主人",
          "image": "./assets/characters/lynd-innkeeper.png",
          "offers": {
            "rest": [
              "一泊{cost}だよ。ゆっくり休めばHPとMPが全回復する。",
              "今夜は泊まっていくかい？"
            ]
          }
        },
        "info": [
          "一晩休めばHPとMPが全回復する。"
        ]
      }
    }
  },
  {
    "id": 1,
    "name": "王都 ミレア",
    "region": "MIREA · THE ROYAL CAPITAL",
    "image": "./assets/scenery/mirea-square.png",
    "travelImage": "./assets/scenery/mirea-travel.png",
    "innCost": 16,
    "potionCost": 18,
    "routes": [
      {
        "town": 0,
        "cost": 20
      },
      {
        "town": 2,
        "cost": 30
      }
    ],
    "facilities": {
      "tavern": {
        "image": "./assets/scenery/mirea-tavern.png",
        "name": "酒場「紅獅子亭」",
        "endingGuest": {
          "id": "mirea-adel", "name": "アデル", "role": "王都近衛騎士団長",
          "image": "./assets/characters/mirea-adel.png",
          "dialoguePageSize": 2,
          "dialogue": [
            "ラインハルトから話を聞いている。誓約の摂政を倒したのは君だそうだな。おかげで王都にも平穏が戻った。",
            "聖都の灰の祭司王までも討ち果たしたそうだな。並の騎士にできることではない。見事なものだ。",
            "君ほどの腕を持つ者なら、我が騎士団でも大いに活躍できるだろう。私と共に、この国を守ってくれないか。",
            "王都近衛騎士団に加わる気はあるか？"
          ],
          "ending": {
            "title": "王都の騎士団長",
            "image": "./assets/scenery/ending-mirea.png",
            "decline": "そうか。残念だが、無理強いはすまい。気が変わったら、いつでも私を訪ねてくれ。",
            "pages": [
              ["ワイバーンの紋章を戴く王旗の下で近衛の徽章を授けられ、あなたは王都近衛騎士団の一員となった。"],
              ["数々の任務を果たし、あなたは仲間たちの信頼を得ていった。","幾年かの後、アデルはあなたに騎士団長の座を譲った。"],
              ["かつて一介の冒険者として王都を訪れたあなたは、今や王都近衛騎士団を率いる身となった。","かの日に仰いだ王旗の下、あなたはこの国を守り続けた。"]
            ]
          }
        },
        "guests": [
          {
            "id": "mirea-reinhard", "name": "ラインハルト", "role": "非番の近衛兵",
            "afterBossDialogue": ["誓約の摂政を止めてくれたな。地下から響く号令が消えて、見張りの兵もようやく肩の力を抜けるようになった。", "赤い王旗を見上げるたび、お前の働きを思い出すだろう。今夜は任務の話を離れて、一緒に杯を上げさせてくれ。"],
            "image": "./assets/characters/mirea-reinhard.png",
            "dialogue": ["赤い王旗の下で国を守る。それが俺たちの誇りだった。まさか王宮の地下で、仲間のいない鎧が歩き出すとはな。", "王宮地下封庫は地下5階だ。浅い階の魔猟犬と空ろな近衛を越えた先には、宮廷の亡霊まで出る。最深部の誓約の摂政を止めてくれ。"]
          },
          {
            "id": "mirea-serena", "name": "セレナ", "role": "王宮の記録官",
            "afterBossDialogue": ["誓約の摂政の討伐を、王宮の記録に書き留めました。歪められた王都の誓約は、あなたの手で解かれたのです。", "地下封庫の記録を調べ直す仕事が待っています。迷宮の主が残したものを、これからは人を守る知恵として伝えていきたいと思います。"],
            "image": "./assets/characters/mirea-serena.png",
            "dialogue": ["古い記録には、王都と辺境の迷宮の主が聖都の封印を支えたとあります。その誓約が、灰の霧で歪められているのです。", "リンドの墓守の騎士と、ここの誓約の摂政。両者を倒さなければ、ヴァルドの最後の封印は開きません。遠回りに見えても、二つの迷宮を訪ねてください。"]
          },
          {
            "id": "mirea-bruno", "name": "ブルーノ", "role": "街道の交易商",
            "dialoguePageSize": 2,
            "afterBossDialogue": ["誓約の摂政を倒した英雄のお出ましか！ 王宮の連中も明るい顔になってな、酒や食料の注文が増えたよ。", "祝いの品を運べるのは商人冥利に尽きる。お前さんも旅支度が要るなら、また声をかけてくれ。今度は景気のいい話ができそうだ。"],
            "image": "./assets/characters/mirea-bruno.png",
            "dialogue": ["ここミレアは、リンドを含む領地を治める王国の中心だ。城塞宮殿と軍務庁の注文だけでも、荷馬車がいくらあっても足りんよ。", "街道を行くなら財布も確認しな。ここからリンドへは20G、聖都ヴァルドへは30Gだ。", "迷宮帰りの連中から聞いた話だが、深く潜るほど、魔物どもは多くの金貨を持っているそうだ。", "宝箱に眠る金も、深い階ほど多いらしい。見つけた箱はきちんと開けて、持ち帰ることだな。", "ただし、欲をかいて命を落とすような真似はするなよ。迷宮で倒れて、寺院で目を覚ましたら財布が半分になっていた、なんて話も聞く。鍛冶代や宿代に困らんよう、危なくなる前に引き返すんだ。稼ぎは無事に持ち帰ってこそだぞ。"]
          }
        ],
        "info": [
          "兵士や旅人が集う酒場だ。客に話しかけてみよう。"
        ]
      },
      "smith": {
        "image": "./assets/scenery/mirea-smith.png",
        "name": "王室御用武器店「赤獅子の武具庫」",
        "owner": {
          "id": "mirea-smith",
          "name": "アルベルト",
          "role": "王都の武具職人",
          "image": "./assets/characters/mirea-smith.png",
          "offers": {
            "weapon": [
              "武器を1段階強化するよ。費用は{cost}だ。",
              "効果は{effect}。強化するかい？"
            ],
            "armor": [
              "防具を1段階強化するよ。費用は{cost}だ。",
              "効果は{effect}。強化するかい？"
            ]
          }
        },
        "info": [
          "近衛と城塞守備隊の武具を鍛える工房だ。持ち帰った魔法の鉱石1個で武器か防具を1段階強化する。加工代は強化する装備の段階に応じて上がる。"
        ]
      },
      "pharmacy": {
        "image": "./assets/scenery/mirea-pharmacy.png",
        "name": "王都薬房「琥珀の天秤」",
        "owner": {
          "id": "mirea-pharmacist",
          "name": "クラリス",
          "role": "王都の薬師",
          "image": "./assets/characters/mirea-pharmacist.png",
          "offers": {
            "buy": [
              "回復薬は1個{cost}だよ。使うとHPが28回復する。",
              "今は{count}個持っているね。1個買うかい？"
            ]
          }
        },
        "info": [
          "王宮地下には空ろな近衛や宮廷の亡霊が出る。回復薬はHPを28回復する。帰還用のMPも残しておこう。"
        ]
      },
      "inn": {
        "image": "./assets/scenery/mirea-inn.png",
        "work": {
          "goldBelow": 20,
          "reward": 40,
          "offer": ["なんだい、旅費もないのかい。しょうがないねえ。宿の仕事を手伝ってくれるなら、40G払うよ。", "働きますか？"],
          "result": "よく働いてくれたね。助かったよ。ほら、これを取っておきな。"
        },
        "name": "宿屋「王冠の窓」",
        "owner": {
          "id": "mirea-innkeeper",
          "name": "エレナ",
          "role": "王都の宿の女主人",
          "image": "./assets/characters/mirea-innkeeper.png",
          "offers": {
            "rest": [
              "一泊{cost}だよ。ゆっくり休めばHPとMPが全回復する。",
              "今夜は泊まっていくかい？"
            ]
          }
        },
        "info": [
          "王都を巡る使者も休む宿だ。宿泊すればHPとMPが全回復する。"
        ]
      }
    }
  },
  {
    "id": 2,
    "name": "聖都 ヴァルド",
    "region": "VALD · THE SACRED CITY",
    "image": "./assets/scenery/vald-square.png",
    "travelImage": "./assets/scenery/vald-travel.png",
    "innCost": 20,
    "potionCost": 20,
    "routes": [
      {
        "town": 0,
        "cost": 45
      },
      {
        "town": 1,
        "cost": 30
      }
    ],
    "facilities": {
      "tavern": {
        "image": "./assets/scenery/vald-tavern.png",
        "name": "巡礼酒場「七つの灯」",
        "endingGuest": {
          "id": "vald-priest", "name": "マティアス", "role": "大聖堂の司祭",
          "image": "./assets/characters/vald-priest.png",
          "dialoguePageSize": 2,
          "dialogue": [
            "おや、あなたが灰の祭司王を倒された方ですか。私は大聖堂に仕える司祭、マティアスと申します。",
            "あなたのおかげで、再び多くの巡礼者がこの街を訪れるようになりました。心より感謝いたします。",
            "世にはまだ、苦しみの中にある人々が大勢います。その力を、そうした人々を救うために役立てていただけないでしょうか。",
            "聖職者となり、信仰の道を歩んでみませんか？"
          ],
          "ending": {
            "title": "祈りの旅路",
            "image": "./assets/scenery/ending-vald.png",
            "decline": "そうですか。どのような道を歩まれようとも、神の御加護がありますように。",
            "pages": [
              ["朝の鐘が鳴り渡るなか、あなたは大聖堂で祝福を受け、遍歴の聖職者となった。","剣と聖典を携え、あなたは再び旅に出た。"],
              ["病める者を見舞い、悲しむ者を慰め、弱き者を守りながら、あなたは各地を巡った。","いつしか、あなたの訪れを心待ちにする人々も増えていった。"],
              ["神の教えを胸に、救いを求める人々のもとへ。","あなたの祈りの旅は、これからも続いてゆく。","その旅路に、神の御加護があらんことを。"]
            ]
          }
        },
        "guests": [
          {
            "id": "vald-elise", "name": "エリーゼ", "role": "異国の巡礼者",
            "afterBossDialogue": ["灰の祭司王を倒してくださったのですね。今朝の鐘を聞いたとき、やっと故郷の家族に良い便りを書けるのだと涙が出ました。", "白い回廊を歩く人々が、また笑い合っています。この街の灯を守ってくださって、ありがとうございます。あなたの旅路にも、穏やかな朝が訪れますように。"],
            "image": "./assets/characters/vald-elise.png",
            "dialogue": ["幾つもの国を越えて、この大聖堂まで来ました。白い回廊に朝の鐘が響く瞬間だけは、道中の不安も忘れられます。", "ヴァルドは王都ほど大きくありません。でも、祈りを携えた旅人を迎えて育った街なのです。どうか、この灯を消さないでください。"]
          },
          {
            "id": "vald-oswald", "name": "オズワルド", "role": "引退した封印守",
            "afterBossDialogue": [
              "灰の祭司王は倒れ、霧の元凶は断たれた。長く封印を見守ってきたが、この日を迎えられるとはな。礼を言うぞ。",
              "これからは祈りを呪いに変えぬよう、わしらが歴史を伝えていかねばならん。おぬしも剣を置いて、しばらくこの街の朝を楽しむとよい。"
            ],
            "dialoguePageSize": 2,
            "image": "./assets/characters/vald-oswald.png",
            "dialogue": [
              "灰の霧の源は、大聖堂の下に眠る封印聖廟じゃ。地下9階の灰の祭司王が、古い祈りを呪いへ変えておる。",
              "リンドの墓守の騎士、王都の誓約の摂政。その二つを倒せば最後の封印は解ける。準備が済んだら最深部の祭壇を調べ、霧の元凶と向き合うのじゃ。",
              "ところで、おぬしは聖廟の「三体の金貨の守り手」を知っておるか。",
              "まだ封印守の見習いだった頃、わしも先代から聞かされた話じゃ。聖都が栄え始めた遠い昔、祈りとともに納められた財を守るために造られたという。",
              "その名はブロンズゴーレム、シルバーゴーレム、そしてゴールドゴーレム。青銅の体、月明かりのような銀の体、灯火もかすむ金の体……。",
              "胸には同じ星の印、肩には古い金貨の顔が刻まれておるそうじゃ。わし自身、長く地下を見張ってきたが、一度もその姿を拝んだことはない。"
            ]
          },
          {
            "id": "vald-marta", "name": "マルタ", "role": "巡礼路の療養師",
            "afterBossDialogue": ["よく帰ってきたね。灰の祭司王を倒したあんたに、こうしてお帰りと言えるのが何より嬉しいよ。", "療養所でも、これからの暮らしを話す人が増えたんだ。あんたも今日は体を休めなさい。人を救った手だ、自分のためにも大事にするんだよ。"],
            "image": "./assets/characters/vald-marta.png",
            "dialogue": ["療養所には、遠い国の言葉しか話せない人も来るんだ。痛む場所を聞くにもひと苦労でね。", "でも、温かいスープを出すと、みんな同じ顔をする。うちの鍋は大聖堂の通訳より働き者かもしれないね。"]
          }
        ],
        "info": [
          "巡礼者たちがひと息つく酒場だ。客に話しかけてみよう。"
        ]
      },
      "smith": {
        "image": "./assets/scenery/vald-smith.png",
        "name": "聖具武器店「銀星の鍛冶場」",
        "owner": {
          "id": "vald-smith",
          "name": "ダリオ",
          "role": "聖都の鍛冶師",
          "image": "./assets/characters/vald-smith.png",
          "offers": {
            "weapon": [
              "武器を1段階強化するよ。費用は{cost}だ。",
              "効果は{effect}。強化するかい？"
            ],
            "armor": [
              "防具を1段階強化するよ。費用は{cost}だ。",
              "効果は{effect}。強化するかい？"
            ]
          }
        },
        "info": [
          "巡礼者を守る刃を鍛える。魔法の鉱石1個で武器か防具を1段階強化する。加工代は装備の段階に応じて上がる。最終決戦の前に備えよう。"
        ]
      },
      "pharmacy": {
        "image": "./assets/scenery/vald-pharmacy.png",
        "name": "修道薬房「白庭の雫」",
        "owner": {
          "id": "vald-pharmacist",
          "name": "ベアトリス",
          "role": "修道薬房の薬師",
          "image": "./assets/characters/vald-pharmacist.png",
          "offers": {
            "buy": [
              "回復薬は1個{cost}だよ。使うとHPが28回復する。",
              "今は{count}個持っているね。1個買うかい？"
            ]
          }
        },
        "info": [
          "修道院の薬草園から届く回復薬だ。HPを28回復する。聖廟の奥では回復とMPの管理を忘れずに。"
        ]
      },
      "inn": {
        "image": "./assets/scenery/vald-inn.png",
        "work": {
          "goldBelow": 45,
          "reward": 50,
          "offer": ["なんだ、金がねえのか。しゃあねえな。宿の仕事を手伝ってくれりゃ、50G渡すぜ。", "働きますか？"],
          "result": "よく働いてくれたな。おかげで助かったぜ。ほら、これをとっといてくれ。"
        },
        "name": "巡礼宿「静鐘の庵」",
        "owner": {
          "id": "vald-innkeeper",
          "name": "セドリック",
          "role": "巡礼宿の主人",
          "image": "./assets/characters/vald-innkeeper.png",
          "offers": {
            "rest": [
              "一泊{cost}だよ。ゆっくり休めばHPとMPが全回復する。",
              "今夜は泊まっていくかい？"
            ]
          }
        },
        "info": [
          "白い回廊に朝の鐘が響く。宿泊でHPとMPを全回復し、聖廟へ向かう支度を整えよう。"
        ]
      }
    }
  }
];
if(typeof module!=='undefined')module.exports=BrowsardryTowns;
