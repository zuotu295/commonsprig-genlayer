# CommonSprig · Stable Studionet 61999

[0x626296a1d9452e11a8f25959845B87268F5d6D35](https://explorer-studio.genlayer.com/address/0x626296a1d9452e11a8f25959845B87268F5d6D35)

Source SHA-256 `3217ec6b0398e312c2c4e0c10ff9ffec12858a9ac115db970704ac8ef8bc272a`

18 finalized transactions · 15 successful executions · 3 expected errors. All received MAJORITY_AGREE. Each linked transaction includes a distinct hash.

Round 1 rejected an outsider, stale approval mask and duplicate signature. Three independent approvals (110, 100, 011) funded books with [5,0,4] and the garden with [7,8,0]. Benches could not collect 20 credits. Balances ended at [0,4,8]. Round 2 includes a confirmed abstention (000) through the browser. Only the book exchange received funding. The sole benches supporter had 12 credits against a cost of 15.

|Action|Signer|Method|Execution|
|---|---|---|---|
|[deploy](https://explorer-studio.genlayer.com/tx/0xe0a93b38e6ffc47f09d9ad53e8cdb1ecc80c196ae0cea6777bc0a2377c260ffb)|1|deploy|SUCCESS|
|[open](https://explorer-studio.genlayer.com/tx/0x398113ef30a0bb2662a23aa9bbb456e68e559039913166cc642340c1bab8c9ef)|1|convene|SUCCESS|
|[outsider](https://explorer-studio.genlayer.com/tx/0x0423781078456c4397b364c118e6ed46b9daee440f0226ad40949a46370ff0c2)|4|propose|Open round membership required|
|[chair](https://explorer-studio.genlayer.com/tx/0x1d0d5888779112720b5c7d6d5b15ff99ba4c3620e1ec7b689cc34843452f6420)|1|propose|SUCCESS|
|[stale](https://explorer-studio.genlayer.com/tx/0x01088153c5228ee1d035b95b597641cb49187d00073b81f86edd42c59ba8a7eb)|1|confirm|Review current ballot first|
|[chairSigns](https://explorer-studio.genlayer.com/tx/0xea3b48041b73dbf4f0a82ea2e83812832c3fb69d61e602740bf5529fe012ba6b)|1|confirm|SUCCESS|
|[duplicate](https://explorer-studio.genlayer.com/tx/0xca9462c9aaa034eeda2f56773f90968ab52766b8bba3a12a160b7dfbcee48b4e)|1|confirm|Ballot already confirmed|
|[member](https://explorer-studio.genlayer.com/tx/0xeed71d4ddf3599bd16956674614e083c0464d5ca1786a6c5c7aeae57ec187ce6)|2|propose|SUCCESS|
|[memberSigns](https://explorer-studio.genlayer.com/tx/0xcedc6f3f57f520b7df20d4421a79b61c0b497367d72763b7058a1b9f3ec2e88c)|2|confirm|SUCCESS|
|[finalMember](https://explorer-studio.genlayer.com/tx/0xc8310257f74baf45e9454a1c39bf46ee65dfe7188b889d0fb96f8e79c58298e1)|3|propose|SUCCESS|
|[close](https://explorer-studio.genlayer.com/tx/0xc6fb3a067065db7feadfe5f2dbe51c3a1a306a2d27f96f5ac3aa80c2d16241de)|3|confirm|SUCCESS|
|[anotherRound](https://explorer-studio.genlayer.com/tx/0x78d35ee73e9b716a5230eb6f2392b7bf59ae2e92da02586672e683aea343d199)|2|convene|SUCCESS|
|[abstain](https://explorer-studio.genlayer.com/tx/0xec0248a4f0d9e801b2f02f4618954736b136285cbc12ee30fab5a56acf23874b)|3|propose|SUCCESS|
|[abstainSigns](https://explorer-studio.genlayer.com/tx/0x574bcdae13d0a8571774884234bbe7681fff74b746465fe03f4b455df3b14c43)|3|confirm|SUCCESS|
|[booksOnly](https://explorer-studio.genlayer.com/tx/0xf1fab52732e66850e454550070eced701794a60015c4dd5de594aa670b445fc1)|2|propose|SUCCESS|
|[booksSign](https://explorer-studio.genlayer.com/tx/0xb2061ebcdde6d1dc29d55ff8df0d316b077d85e877547999545d76721beb4074)|2|confirm|SUCCESS|
|[benchesOnly](https://explorer-studio.genlayer.com/tx/0x0b886aac9171b03b5e6f97806f02db5f8de2dd5aa199bfd869692328d8e7249b)|1|propose|SUCCESS|
|[benchesSign](https://explorer-studio.genlayer.com/tx/0x320083c009bc77cbb4ab15403d997120ccd53d9b2f775b9b0cd4a921c299fba2)|1|confirm|SUCCESS|

## Signing addresses

1. `0xE4141E5cD8daB28A715c7214d051F1f634439434`
2. `0x725189536Db89612A6d8598a8778DF5EE0eF8B59`
3. `0x445B79591788385190A19B702a801dAA829F1BD2`
4. `0x94F5B2af55E2c658b074a1b56F1dA717F096f5Bc`

Full arguments, votes, decoded observations and state reads are in [evidence.json](evidence.json). Run `npm run verify` to query the live network.
