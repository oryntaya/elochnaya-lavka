export interface Credit {
  title: string;
  author: string;
  license: string;
  licenseUrl?: string;
  source: string;
}

const CC = {
  "CC0 1.0": "https://creativecommons.org/publicdomain/zero/1.0/",
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-SA 2.0": "https://creativecommons.org/licenses/by-sa/2.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  "Public Domain Mark 1.0": "https://creativecommons.org/publicdomain/mark/1.0/",
} as const;

const c = (
  title: string,
  author: string,
  license: keyof typeof CC,
  source: string,
): Credit => ({ title, author, license, licenseUrl: CC[license], source });

export const credits: Credit[] = [
  c("Главный баннер: Looking up at a large Christmas tree", "aismallard", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Looking_up_at_a_large_Christmas_tree.jpg"),
  c("Шар «Рубиновый»", "Snufkin", "CC0 1.0", "https://stocksnap.io/photo/christmas-tree-KC0O9T5GIB"),
  c("Шар «Бархатный»", "Markus Spiske", "CC0 1.0", "https://stocksnap.io/photo/red-christmas-F7ROCH2CCD"),
  c("Бисерные шары с бантом", "Olugold", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Beaded_Christmas_ornaments.jpg"),
  c("Мишура «Золотая искра»", "Jennifer C.", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:String_of_tinsel_on_Christmas_tree.jpg"),
  c("Соломенный ангел", "Michal Osmenda", "CC BY-SA 2.0", "https://commons.wikimedia.org/wiki/File:Angel_on_a_Christmas_tree_(5274608959).jpg"),
  c("Альпака на ёлку", "Missvain", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:Alpaca_Christmas_ornament_-_November_2023_-_Sarah_Stierch.jpg"),
  c("Венок «Хвойный»", "Dave Meier", "CC0 1.0", "https://stocksnap.io/photo/christmas-wreath-1D6D6105AE"),
  c("Венок «Рождественская лента»", "chris.rycroft", "CC BY 2.0", "https://www.flickr.com/photos/193316968@N06/51805941114"),
  c("Пряничный дом «Зимняя сказка»", "joncutrer", "CC0 1.0", "https://www.flickr.com/photos/47121680@N00/51766545637"),
  c("Домик «Мятный»", "kcxd", "CC BY 2.0", "https://www.flickr.com/photos/26786061@N00/16117636516"),
  c("Носки для подарков", "Alabama Extension", "Public Domain Mark 1.0", "https://www.flickr.com/photos/184594136@N08/52530691523"),
  c("Подарочная коробка с лентой", "Negative Space", "CC0 1.0", "https://stocksnap.io/photo/christmas-holiday-N48V8SK5K3"),
  c("Свеча на деревянной подставке", "Lorie Shaull", "CC BY 2.0", "https://www.flickr.com/photos/11020019@N04/52640568423"),
  c("Свечи в стекле", "James E. Petts", "CC BY-SA 2.0", "https://www.flickr.com/photos/14730981@N08/51884156141"),
];
