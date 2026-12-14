import { tr8 } from "./config";

export const enterprisePlan = {
  title: tr8("Vyplatí se další pobočka?", "Will a new branch pay off?", "Lohnt sich eine neue Filiale?", "Окупится ли новый филиал?", "Чи окупиться нова філія?", "新しい支店は元が取れる？", "¿Compensa abrir otra sucursal?", "Ouvrir une nouvelle agence, ça vaut le coup ?"),
  preview: tr8("Plán nanečisto. Nic neutratíš.", "Try a plan without spending anything.", "Probiere es aus, ohne etwas auszugeben.", "Это расчёт. Деньги не спишутся.", "Це розрахунок. Гроші не спишуться.", "試算なので、お金は減りません。", "Simula el plan sin gastar nada.", "Fais une simulation sans rien dépenser."),
  industry: tr8("Obor", "Industry", "Branche", "Отрасль", "Галузь", "業種", "Sector", "Secteur"),
  branches: tr8("Nové pobočky", "New branches", "Neue Filialen", "Новые филиалы", "Нові філії", "新しい支店", "Sucursales nuevas", "Nouvelles agences"),
  stock: tr8("Přidat dávku zásob na každou novou pobočku", "Add one stock batch per new branch", "Je neuer Filiale eine Ladung Vorräte einplanen", "Добавить партию сырья на каждый новый филиал", "Додати партію сировини на кожну нову філію", "各新店舗に在庫を1ロットずつ追加", "Añadir un lote de suministros por sucursal nueva", "Ajouter un lot de fournitures par nouvelle agence"),
  upfront: tr8("Na začátku zaplatíš", "Upfront cost", "Startkosten", "Начальные затраты", "Початкові витрати", "初期費用", "Coste inicial", "Coût initial"),
  delta: tr8("Změna za herní rok", "Change per game year", "Änderung pro Spieljahr", "Изменение за игровой год", "Зміна за ігровий рік", "ゲーム内の1年あたりの変化", "Cambio por año de juego", "Évolution par an dans le jeu"),
  revenue: tr8("Tržby", "Revenue", "Umsatz", "Выручка", "Виторг", "売上", "Ingresos", "Chiffre d’affaires"),
  cost: tr8("Náklady včetně nájmu a daně", "Costs including rent and tax", "Kosten inkl. Miete und Steuer", "Расходы с арендой и налогом", "Витрати з орендою й податком", "家賃と税金を含む経費", "Gastos con alquiler e impuestos", "Frais, loyer et impôts compris"),
  payback: tr8("Návratnost v herních letech", "Payback in game years", "Amortisation in Spieljahren", "Окупаемость в игровых годах", "Окупність в ігрових роках", "回収までのゲーム内年数", "Recuperación en años del juego", "Retour en années de jeu"),
  loss: tr8("Při tomto zisku se náklady nevrátí.", "At this profit, the cost is not recovered.", "Bei diesem Gewinn deckst du die Startkosten nicht.", "При такой прибыли затраты не окупятся.", "За такого прибутку витрати не окупляться.", "この利益では初期費用を回収できません。", "Con este beneficio no recuperas el coste.", "Ce bénéfice ne couvre pas le coût initial."),
  lesson: tr8(
    "Počáteční cenu vyděl přírůstkem ročního zisku všech firem. Odhad počítá se stejnými podmínkami a nezahrnuje další nákupy zásob.",
    "Divide upfront cost by the rise in yearly profit across all businesses. This estimate holds conditions constant and excludes future restocking.",
    "Teile die Startkosten durch den zusätzlichen Jahresgewinn aller Firmen. Die Schätzung setzt gleiche Bedingungen voraus und schließt spätere Nachkäufe aus.",
    "Раздели начальные затраты на прирост годовой прибыли всех компаний. Условия считаем неизменными, будущие закупки не учитываем.",
    "Поділи початкові витрати на приріст річного прибутку всіх компаній. Умови вважаємо незмінними, майбутні закупівлі не враховуємо.",
    "初期費用を全事業の年間利益の増加額で割ります。条件が変わらないと仮定し、今後の仕入れ費用は含めません。",
    "Divide el coste inicial entre el aumento del beneficio anual de todas las empresas. Se suponen condiciones constantes y se excluyen futuras reposiciones.",
    "Divise le coût initial par la hausse du bénéfice annuel de toutes tes entreprises. Cette estimation suppose des conditions stables et exclut le réapprovisionnement futur.",
  ),
};
