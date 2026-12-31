/* The characters of the language keys in Oryx, such as DE_AE, when the name of the code
 * does not tell them. Taken from metadata.zsa.io.
 * "code character", one after another. */
const LANGUAGE_KEYS: Record<string, string> = {
  BE: "ACUT ´ AGRV à AMP & APOS ' AT @ CCED ç DCIR ^ DEG ° DIAE ¨ EACU é EGRV è EURO € GRTR > LESS < LSBR [ MICR µ MU µ OVRR ° PARA § PND £ RSBR ] SECT § SUP2 ² SUP3 ³ TILT ~ UGRV ù UMLT ¨",
  BP: "AE æ AGRV à APOS ' AT @ CCED ç DCRC ^ DEGR ° DQOT \" DTRM ¨ ECIR ê ECUT é EGRV è EURO € GRTR > LESS < LGIL « MDSH — NDSH – NDSH_MAC – OE œ PARG ¶ QEST ? RGIL » UGRV ù",
  BR: "1UP ¹ 2UP ² 3UP ³ ACUT ´ CCDL ç CENT ¢ DEG ° FORD ª GRAV ` KPCM , KPDT . MORD º NDAC ´ NDCR ^ NDGV ' NDTD ~ NDTR ¨ NOT ¬ PND £ SECT § TRMA ¨",
  CH: 'ACUT ´ AE ä AT @ BRBR ¦ CARR ^ CELA ç CENT ¢ DIER ¨ DQOT " EURO € LESS < MORE > NOTL ¬ OE ö PARA § PAST * POND £ QST ? RING ° UE ü',
  CSA: "1HLF ½ 1QRT ¼ 3ON8 ⅜ 3QRT ¾ 5ON8 ⅝ 7ON8 ⅞ 8NOT ♪ AE æ AGRV à APOS ' BPIP ¦ CCED ç CENT ¢ CPRT © CURR ¤ DACT ´ DARW ▼ DBRV ˘ DCAR ˇ DCED ¸ DCRC ^ DDCT ˝ DDTA ˙ DEGR ° DGRV ` DLSI ı DMCR ¯ DOGO ˛ DQOT \" DRNG ° DTLD ~ DTRM ¨ ECUT é EGRV è ENG ŋ ETH ð EURB € EURO € GRTR > HSTK ħ HZBR ― IJ ĳ IQST ¿ IXLM ¡ KRA ĸ LARW ◀ LDQT “ LESS < LFLD ŀ LGIL « LQOT ‘ LSTK ł MOMEG ω MU μ NAPO ŉ NBSP ⎵ NEGT ¬ OBEL ÷ OE œ OMEG ω ORDA ª ORDO º OSTK ø PARG ¶ POUND £ PSMS ± QEST ? RARW ▶ RDQT ” RGIL » RQOT ’ RTM ® SECT § SHYP ‐ SLASH / SRPS ß SUP1 ¹ SUP2 ² SUP3 ³ THORN þ TIMS × TM ™ T_STROKE ŧ UGRV ù UP_ARROW ▲ YEN ¥",
  CZ: "AACU á ACUT ´ AT @ BREV ˘ CARN ˇ CCAR č CDST đ CEDL ¸ CLST ł CURR ¤ DACU ˝ DIAE ¨ DIV ÷ DOTA ˙ EACU é ECAR ě EURO € IACU í LDST đ LLST ł MUL × OGON ˛ RCAR ř RNGA ° SCAR š SECT § SS ß UACU ú URNG ů YACU ý ZCAR ž",
  DE: 'ACUT ´ AE ä AT @ DQOT " EURO € LESS < MORE > OE ö PARA § QST ? RING ° SQ2 ² SQ3 ³ SS ß UE ü',
  DK: "ACUT ´ AE æ ARNG å AT @ CURR ¤ DIAE ¨ EURO € HALF ½ OSTR ø PND £ SECT §",
  EE: "ACUT ´ ADIA ä AT @ CARN ˇ CURR ¤ EURO € HALF ½ ODIA ö OTIL õ PND £ SCAR š SECT § UDIA ü ZCAR ž",
  ES: "ACUT ´ APOS ' ASML ª AT @ CCED ç EURO ½ GRTR > GRTR_MAC > IEXL ¡ IQUE ¿ LESS < LESS_MAC < NOT ¬ NTIL ñ OVDT · OVRR º",
  ES_LA:
    "01 \\ 02 ¬ 03 @ 04 ` 05 ^ 06 ~ 07 ñ 08 ñ 09 _ 10 - 11 : 12 . 13 ; 14 , 15 > 16 < 17 ] 18 } 19 [ 20 { 21 * 22 + 23 ¨ 24 ´ 25 ¡ 26 ¿ 27 ? 28 ' 29 = 30 ) 31 ( 32 / 33 & 34 % 35 $ 36 # 37 \" 38 ! 39 ° 40 | 41 < 42 >",
  FR: "AGRV à AMP & APOS ' AT @ BULT ¤ CCED ç CCIRC ^ EACU é EGRV è EURO € GRTR > LESS < MU μ OVRR ° PND £ SECT § SUP2 ² UGRV ù UMLT ¨",
  FRCA: '01 ¯ 02 µ 03 ] 04 [ 05 { 06 } 07 # 08 \\ 09 | 10 > 11 < 12 ¸ 13 ` 14 ¨ 15 ^ 16 é 17 ~ 18 ¶ 19 § 20 ½ 21 ¼ 22 ³ 23 ² 24 ¦ 25 ¬ 26 ¤ 27 ¢ 28 £ 29 @ 30 ± 31 ? 32 / 33 "',
  FRCH: "ACUT ´ ADIA ä AGRV à AT @ BRKP ¦ CCED ç CENT ¢ DEG ° DIAE ¨ EACU é EGRV è EURO € NOT ¬ ODIA ö PND £ SECT § UDIA ü",
  HR: "ACUT ´ AT @ BREV ˘ CACU ć CARN ˇ CCAR č CEDL ¸ CLST ł CURR ¤ DACU ˝ DIAE ¨ DIV ÷ DOTA ˙ DSTR đ EURO € LLST ł MUL × OGON ˛ RNGA ° SCAR š SECT § SS ß ZCAR ž",
  HU: 'AA á ACUT ´ AT @ BRV ˘ CRSS × DIV ÷ DQOT " EE é EURO € II í LESS < MORE > OE ö OEE ő OO ó PARA § QST ? RING ° SS ß UE ü UEE ű UU ú',
  IS: "01 : 02 ; 03 | 04 > 05 < 06 * 07 ´ 08 ? 09 _ 10 ¨ 11 = 12 ( 13 / 14 & 15 + 16 ´ 17 ' 18 - 19 ° 20 ö 21 æ 22 ð 23 ) 24 \" 25 ö 26 þ 27 æ 28 ð 29 þ",
  IT: "AGRV à AT @ CCED ç DEG ° EACU é EGRV è EURO € IGRV ì OGRV ò PND £ SECT § UGRV ù",
  JP: "AT @ YEN ¥",
  KK: '01 № 02 ю 03 б 04 ь 05 т 06 и 07 м 08 ч 09 я 10 э 11 ж 12 д 13 л 14 о 15 р 16 п 17 а 18 в 19 ы 20 ф 21 ъ 22 х 23 з 24 щ 25 ш 26 г 27 н 28 е 29 к 30 у 31 ц 32 й 33 һ 34 ө 35 қ 36 ұ 37 ү 38 . 39 , 40 ғ 41 ң 42 і 43 ә 44 "',
  KR: "AT @ WON ₩",
  LT: "ACUT ´ AOGO ą AT @ CCAR č DLQU „ EDOT ė EOGO ę EURO € IOGO į LDQU “ NDSH – SCAR š SECT § UMAC ū UOGO ų ZCAR ž",
  NO: 'ACUT ´ AE ø AM å APOS \' AT @ BSLS_ALT \\ BULT ¤ ETH ð EURO € GRTR > HALF ½ LESS < MU µ OSLH æ PIPE_ALT | PND # QUO2 " QUOT " TH þ UMLT ö',
  NRW: "ACUT ´ ACUT_MAC ´ AE æ APOS_MAC ' ARNG å AT @ BSLS_MAC / CURR ¤ DIAE ¨ EURO € GRTR_MAC > LESS_MAC < OSTR ø PND £ SECT §",
  PL: "01 ż 02 ź 03 ś 04 ó 05 ń 06 ł 07 ę 08 ć 09 ą",
  PT: "ACUT ´ AT @ CCED ç DIAE ¨ EURO € FORD ª LDAQ « MORD º PND £ RDAQ » SECT §",
  PT_OSX:
    "ACUT ´ AE æ AEQL ≈ ARNG å AT @ BULT • CARN ˇ CCED ç CEDL ¸ CENT ¢ COPY © DACU ˝ DAGG † DCIR ˆ DDAG ‡ DEG ° DIAE ¨ DIV ÷ DLQU „ DLSI ı DOTA ˙ ELLP … EURO € FHK ƒ FI ﬁ FL ﬂ FORD ª FRSL ⁄ GTEQ ≥ IEXL ¡ INCR ∆ INFN ∞ INTG ∫ IQUE ¿ LDAQ « LDQU “ LOZN ◊ LSAQ ‹ LSQU ‘ LTEQ ≤ MACR ¯ MDDT · MDSH — MICR µ MORD º NARP ∏ NARS ∑ NDSH – NEQL ≠ NOT ¬ OE œ OGON ˛ OMEG ω OSTR ø PDIF ∂ PERM ‰ PI π PILC ¶ PLMN ± PND £ RDAQ » RDQU ” REGD ® RNGA ˚ RSAQ › RSQU ’ SECT § SLQU ‚ SQRT √ SS ß STIL ˜ TM ™ YEN ¥",
  RO: "ABRV ă ACIR â ACUT ´ AT @ BREV ˘ CARN ˇ CEDL ¸ COPY © DACU ˝ DCIR ^ DGRV ` DIAE ¨ DLQU „ DOTA ˙ DSTR đ DTIL ~ EURO € ICIR î LDAQ « LSTR ł NDSH – OGON ˛ PLMN ± RDAQ » RDQU ” RNGA ° SCOM ș SECT § SS ß TCOM ț",
  RU: "A а BE б CHE ч DE д E э EF ф EL л EM м EN н ER р ES с GHE г HA х HARD ъ I и IE е KA к NUM № O о PE п RUBL ₽ SHA ш SHCH щ SHTI й SOFT ь TE т TSE ц U у VE в YA я YERU ы YO ё YU ю ZE з ZHE ж",
  SE: "AA å ACUT ´ ADIA ä APOS ' AT @ BULT ¤ DIAE ¨ EURO € GRTR > GRTR_MAC > LESS < LESS_MAC < MU µ OSLH ö PND £ SECT § SECT_MAC §",
  SI: "ACCU ´ AT @ BREV ˘ CACU ć CARN ˇ CCAR č CEDL ¸ CLST ł CURR ¤ DACU ˝ DEG ° DIAE ¨ DIV ÷ DOTA ˙ DSTR đ EURO € LLST ł MUL × OGON ˛ SCAR š SS ß ZCAR ž",
  SK: "AACU á ACUT ´ ADIA ä AT @ BREV ˘ CARN ˇ CCAR č CDST đ CEDL ¸ CLST ł CURR ¤ DACU ˝ DIAE ¨ DIV ÷ DOTA ˙ EACU é EURO € IACU í LCAR ľ LDST đ LLST ł MUL × NCAR ň OCIR ô OGON ˛ RNGA ° SCAR š SECT § SS ß TCAR ť UACU ú YACU ý ZCAR ž",
  TR: "ACUT ´ AE æ AT @ CCED ç DIAE ¨ EACU é EURO € GBRV ğ HALF ½ IDOT i LIRA ₺ ODIA ö PND £ SCED ş SS ß UDIA ü",
  UA: "01 « 02 » 03 ? 04 : 05 ; 06 № 07 \" 08 [ 09 ] 10 ' 11 . 12 ю 13 б 14 ь 15 т 16 и 17 м 18 с 19 ч 20 я 21 є 22 ж 23 д 24 л 25 о 26 р 27 п 28 а 29 в 30 і 31 ф 32 ї 33 х 34 з 35 щ 36 ш 37 ґ 38 г 39 н 40 е 41 к 42 у 43 ц 44 й 45 ,",
  UK: "AACU á AT @ BRKP ¦ EACU é EURO € IACU í NOT ¬ OACU ó PND £ UACU ú",
  US: "AACU á ACUT ´ ADIA ä AE æ ARNG å BRKP ¦ CCED ç CENT ¢ COPY © CURR ¤ DEG ° DIAE ¨ DIV ÷ EACU é ETH ð EURO € HALF ½ IACU í IEXL ¡ IQUE ¿ LDAQ « LSQU ‘ MICR µ MUL × NOT ¬ NTIL ñ OACU ó ODIA ö OSTR ø PILC ¶ PND £ QRTR ¼ RDAQ » REGD ® RSQU ’ SECT § SS ß SUP1 ¹ SUP2 ² SUP3 ³ THRN þ TQTR ¾ UACU ú UDIA ü YEN ¥",
};

/** The character of every language key, by its code. */
export const ZSA_LANGUAGE_CHARS: ReadonlyMap<string, string> = new Map(
  Object.entries(LANGUAGE_KEYS).flatMap(([language, keys]) => {
    const parts = keys.split(" ");

    return parts.flatMap((name, i): [string, string][] =>
      i % 2 === 0 ? [[`${language}_${name}`, parts[i + 1]]] : [],
    );
  }),
);
