// Doplňující otázky (prisma/build-courses-sql.cjs). Řádek: [obtížnost 1-5, otázka, správná, [3 špatné], vysvětlení]
module.exports = {
  extra: {
    "mat-objem-kvadr-krychle": [
      [      1, "Krychle má hranu 4 cm. Kolik cm je součet délek všech jejích hran?", "48 cm", ["16 cm","24 cm","64 cm"], "12 hran · 4 cm = 48 cm."],
    ],
    "mat-osova-soumernost": [
      [1,"Písmeno I tvoří jediná svislá úsečka bez patek. Kolik má tato kresba os souměrnosti?","2",["0","1","4"],"Jedna osa je přímka obsahující úsečku, druhá je kolmice vedená jejím středem. Jsou tedy dvě."],
      [4,"Písmeno H tvoří dvě stejně dlouhé svislé úsečky vedle sebe a vodorovná spojnice jejich středů. Kolik os souměrnosti má tato kresba?","2",["1","0","4"],"Svislá osa vymění obě svislice a vodorovná osa vede spojnicí. V šikmém směru by se svislice nezachovaly, takže jsou dvě osy."],
    ],
  },
};
