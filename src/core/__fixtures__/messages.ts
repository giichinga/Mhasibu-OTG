/** Real messages (copied verbatim, quirks included) used as the parser's test corpus. */
export const SMS = {
  sentNoPhone:
    'UL5IU4O3W7 Confirmed. Ksh200.00 sent to NIMROD  MINA on 5/12/26 at 5:45 PM. New M-PESA balance is Ksh765.12. Transaction cost, Ksh0.00. Amount you can transact within the day is 499,620.00. See all your balances now https://saf.cx/kWQpy',
  sentWithPhone:
    'UKTIU3UD70 Confirmed. Ksh21.00 sent to COLLINS  KIPTOO 0707444791 on 29/11/26 at 2:18 PM. New M-PESA balance is Ksh878.26. Transaction cost, Ksh0.00.  Amount you can transact within the day is 499,879.00. See all your balances now https://saf.cx/iqIzU',
  sentWithCost:
    'UKUIU3ZVND Confirmed. Ksh130.00 sent to Aloise  Ndungu 0796890082 on 30/11/26 at 5:28 PM. New M-PESA balance is Ksh143.26. Transaction cost, Ksh7.00.  Amount you can transact within the day is 499,777.00. See all your balances now https://saf.cx/iqIzU',
  paid:
    'UL5IU4PA6X Confirmed. Ksh20.00 paid to Churchill Mukire Mugure. on 5/12/26 at 8:06 PM.New M-PESA balance is Ksh745.12. Transaction cost, Ksh0.00. Amount you can transact within the day is 499,600.00. See all your balances now https://saf.cx/kWQpy',
  paidIford:
    'UKUED3ULIF Confirmed. Ksh120.00 paid to IFORD ENTERPRISES. on 30/11/26 at 4:13 PM.New M-PESA balance is Ksh0.00. Transaction cost, Ksh0.00. Amount you can transact within the day is 499,780.00. See all your balances now https://saf.cx/kWQpy',
  paidTransTrum:
    'UKTIU3V3PC Confirmed. Ksh100.00 paid to Trans Trum L475. on 29/11/26 at 5:23 PM.New M-PESA balance is Ksh778.26. Transaction cost, Ksh0.00. Amount you can transact within the day is 499,779.00. See all your balances now https://saf.cx/kWQpy',
  paidBus:
    'UKTIU3VQXB Confirmed. Ksh200.00 paid to SM332. on 29/11/26 at 6:35 PM.New M-PESA balance is Ksh493.26. Transaction cost, Ksh0.00. Amount you can transact within the day is 499,494.00. See all your balances now https://saf.cx/kWQpy',
  paybillSavings:
    'UKTIU3SO6J Confirmed. Ksh50.00 sent to IM BANK C2B for account 02407717546150 on 29/11/26 at 12:03 AM New M-PESA balance is Ksh949.26. Transaction cost, Ksh0.00.Amount you can transact within the day is 499,950.00. See all your balances now https://saf.cx/kWQpy',
  paybillGas:
    'UKTIU3SP8U Confirmed. Ksh30.00 sent to M-GAS LIMITED for account 7983760 on 29/11/26 at 6:47 AM New M-PESA balance is Ksh919.26. Transaction cost, Ksh0.00.Amount you can transact within the day is 499,920.00. See all your balances now https://saf.cx/kWQpy',
  receivedMasked:
    'UKTBW3UGD7 Confirmed.You have received Ksh100.00 from KENNETH  MUTURI 0795***442 on 29/11/26 at 12:55 PM  New M-PESA balance is Ksh100.00. Invest & earn daily interest with ZIIDI on https://saf.cx/cF6ir',
  receivedDad:
    'UKU863YGDE Confirmed.You have received Ksh200.00 from DAVID  KARIUKI 0119***437 on 30/11/26 at 5:17 PM  New M-PESA balance is Ksh280.26. Invest & earn daily interest with ZIIDI on https://saf.cx/cF6ir',
  receivedBrother:
    'UL1ED3XQ3B Confirmed.You have received Ksh90.00 from antonny  njoroge 0114***258 on 1/12/26 at 10:11 AM  New M-PESA balance is Ksh108.26. Invest & earn daily interest with ZIIDI on https://saf.cx/cF6ir',
  receivedBank:
    'UL2IU48H82 Confirmed. You have received Ksh250.00 from IM BANK LIMITED- APP on 2/12/26 at 1:17 PM. New M-PESA balance is Ksh867.88. Buy goods with M-PESA.',
  receivedSwaleh1:
    'UKUIK3YC4R Confirmed.You have received Ksh100.00 from Swaleh  Asnan 0700***472 on 30/11/26 at 10:39 AM  New M-PESA balance is Ksh100.00. Invest & earn daily interest with ZIIDI on https://saf.cx/cF6ir',
  receivedSwaleh2:
    'UL1IK45YLO Confirmed.You have received Ksh15.00 from Swaleh  Asnan 0700***472 on 1/12/26 at 8:28 PM  New M-PESA balance is Ksh15.00. Invest & earn daily interest with ZIIDI on https://saf.cx/cF6ir',
  sentBrother:
    'UKUIU3XXVW Confirmed. Ksh50.00 sent to ANTONNY  NJOROGE 0794529877 on 30/11/26 at 9:07 AM. New M-PESA balance is Ksh101.26. Transaction cost, Ksh0.00.  Amount you can transact within the day is 499,928.00. See all your balances now https://saf.cx/iqIzU',
  sentShopping:
    'UL1IU42UE3 Confirmed. Ksh65.00 sent to EUNICE  MUHIA 0713339283 on 1/12/26 at 10:47 AM. New M-PESA balance is Ksh0.00. Transaction cost, Ksh0.00.  Amount you can transact within the day is 499,875.00. See all your balances now https://saf.cx/iqIzU',
  sentGroceries:
    'UL1IU45Y6E Confirmed. Ksh60.00 sent to Rose  Aduor on 1/12/26 at 8:01 PM. New M-PESA balance is Ksh51.88. Transaction cost, Ksh0.00. Amount you can transact within the day is 499,794.00. See all your balances now https://saf.cx/kWQpy',
  sentPatrick1:
    'UL2IU48IH4 Confirmed. Ksh200.00 sent to patrick  mwakalu on 2/12/26 at 2:12 PM. New M-PESA balance is Ksh527.88. Transaction cost, Ksh0.00. Amount you can transact within the day is 499,660.00. See all your balances now https://saf.cx/kWQpy',
  sentPatrick2:
    'UL2IU48L72 Confirmed. Ksh100.00 sent to patrick  mwakalu on 2/12/26 at 2:13 PM. New M-PESA balance is Ksh427.88. Transaction cost, Ksh0.00. Amount you can transact within the day is 499,560.00. See all your balances now https://saf.cx/kWQpy',
  sentRodney:
    'UKUED3UAJW Confirmed. Ksh100.00 sent to RODNEY  AMUDAVI on 30/11/26 at 2:55 PM. New M-PESA balance is Ksh0.00. Transaction cost, Ksh0.00. Amount you can transact within the day is 499,900.00. See all your balances now https://saf.cx/kWQpy',
  fulizaPartial:
    'UKTED3OZPL\n Confirmed. Ksh 100.00 from your M-PESA has been used to partially pay your outstanding Fuliza M-PESA. Your available Fuliza M-PESA limit is Ksh 81.86. Your M-PESA balance is 0.00.',
  fulizaFull:
    'UL1IU44V4S\n Confirmed. Ksh 38.12 from your M-PESA has been used to fully pay your outstanding Fuliza M-PESA. Available Fuliza M-PESA limit is Ksh 100.00. Your M-PESA balance is 61.88.',
  fulizaBorrow:
    'UKUED3UAJW Confirmed. Fuliza M-PESA amount is Ksh 100.00. Access Fee charged Ksh 1.00. Total Fuliza M-PESA outstanding amount is Ksh222.14 due on 11/12/26. To check daily charges, Dial *334#OK Select Query Charges',
  truncated: 'UL3IU4C8BC Confirmed. Ksh1.00 paid to Novia East Africa ',
  notMpesa: 'Your OTP is 482913. Do not share it with anyone.',
} as const;
