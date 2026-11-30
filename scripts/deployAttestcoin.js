const { ethers, network, upgrades, addressBook } = require('hardhat');

//  npx hardhat verify --network cc3_testnet <ADDRESS> <HOLDER> Attestcoin ATC 10000000000000000000000000
async function main() {
    const [deployer] = await ethers.getSigners();
 
    console.log('\x1b[32m%s\x1b[0m', 'Connected to network: ', network.name);
    console.log('\x1b[32m%s\x1b[0m', 'Account address: ', deployer.address);
    console.log('\x1b[32m%s\x1b[0m', 'Account balance: ', await ethers.provider.getBalance(deployer.address));

    const owner = "0x7B17116c5C56264a70B956FEC54E3a3736e08Af0";

    const name = "Attestcoin-Test";
    const symbol = "ATC-Test";
    const totalSupply = 10000000000000000000000000n; // target issuance of Attestcoin

    
    // Contract deployed with transparent proxy
    const AttestcoinContract = await ethers.getContractFactory('Attestcoin');
    const attestcoin = await AttestcoinContract.deploy(
        owner,
        name,
        symbol,
        totalSupply
    );
    await attestcoin.waitForDeployment();
  
    console.log(
        '\x1b[32m%s\x1b[0m',
        'Attestcoin deployed at address: ',
        attestcoin.target
    );
  
    console.log('\x1b[32m%s\x1b[0m', 'Account balance: ', await ethers.provider.getBalance(deployer.address));

    console.log('Contract deployed!');
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
