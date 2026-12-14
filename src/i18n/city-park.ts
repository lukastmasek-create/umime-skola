import { tr8 } from "./config";

export const parkText = {
  title: tr8("Park nanečisto", "Try a park", "Park testen", "Примерить парк", "Приміряти парк", "公園を試す", "Probar un parque", "Tester un parc"),
  prompt: tr8("Kde park pomůže nejvíc domům?", "Where would a park help the most homes?", "Wo hilft ein Park den meisten Häusern?", "Где парк поможет большему числу домов?", "Де парк допоможе найбільшій кількості будинків?", "どこに公園を作ると一番多くの家が喜ぶかな？", "¿Dónde beneficiaría el parque a más viviendas?", "Où le parc profiterait-il au plus de logements ?"),
  move: tr8("Klepni do mapy nebo použij šipky. Nic neutratíš.", "Tap the map or use the arrows. No coins spent.", "Tippe auf die Karte oder nutze die Pfeile. Kostenlos.", "Нажми на карту или используй стрелки. Монеты не тратятся.", "Натисни на мапу або скористайся стрілками. Монети не витрачаються.", "地図をタップするか矢印で移動。コインは使いません。", "Toca el mapa o usa las flechas. No gastas monedas.", "Touche la carte ou utilise les flèches. Aucune pièce dépensée."),
  blocked: tr8("Tady není volné místo. Zkus jinou plochu.", "That space is occupied. Try another spot.", "Belegt. Probiere einen anderen Platz.", "Место занято. Попробуй другое.", "Місце зайняте. Спробуй інше.", "空きがありません。別の場所を試そう。", "Este espacio está ocupado. Prueba otro.", "Cet emplacement est occupé. Essaie ailleurs."),
  gain: tr8("Spokojenější domy", "Happier homes", "Zufriedenere Häuser", "Дома, где стали счастливее", "Будинки, де стали щасливішими", "満足度が上がる家", "Hogares más felices", "Foyers plus heureux"),
  offline: tr8("Z toho bez příjezdu", "Of these, no road access", "Davon ohne Zufahrt", "Из них без подъезда", "З них без під’їзду", "うち道路がない家", "De ellos, sin acceso vial", "Dont sans accès routier"),
  rule: tr8(
    "Čím blíž jsou středy domu a parku, tím víc roste spokojenost. Na hranici kruhu ({n} polí) už je vliv nulový.",
    "The closer the centers of the home and park, the more happiness rises. The effect reaches zero at the ring ({n} tiles).",
    "Je näher die Mittelpunkte von Haus und Park liegen, desto mehr steigt die Zufriedenheit. Am Ring ({n} Felder) endet der Effekt.",
    "Чем ближе центры дома и парка, тем сильнее растёт счастье. На границе круга ({n} клеток) эффект равен нулю.",
    "Що ближчі центри будинку й парку, то більше зростає щастя. На межі кола ({n} клітинок) вплив нульовий.",
    "家と公園の中心が近いほど満足度が上がります。円の境界（{n}マス）で効果はゼロになります。",
    "Cuanto más cerca estén los centros de la casa y el parque, más sube la felicidad. En el círculo ({n} casillas) el efecto llega a cero.",
    "Plus les centres du parc et de la maison sont proches, plus le bonheur augmente. Sur le cercle ({n} cases), l’effet est nul."
  ),
  road: tr8(
    "Modrá cesta vede k okraji mapy. Aby se lidé nastěhovali, musí s ní dům sousedit stranou, ne rohem.",
    "Blue roads reach the map edge. People can only move in if the home shares a side with one, not just a corner.",
    "Blaue Straßen führen zum Kartenrand. Zum Einziehen muss eine Hausseite an die Straße grenzen. Eine Ecke reicht nicht.",
    "Синие дороги ведут к краю карты. Для заселения дом должен касаться такой дороги стороной, а не только углом.",
    "Сині дороги ведуть до краю мапи. Для заселення будинок має прилягати до такої дороги стороною, а не лише кутом.",
    "青い道路は地図の端までつながっています。家に人が住むには、角だけでなく辺で道路と接する必要があります。",
    "Las vías azules llegan al borde del mapa. Para que haya residentes, la casa debe tocar una vía por un lado, no solo por una esquina.",
    "Les routes bleues rejoignent le bord de la carte. Pour accueillir des habitants, la maison doit toucher une route par un côté, pas seulement un coin."
  ),
};
