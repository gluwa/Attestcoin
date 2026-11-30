require('dotenv');
const { expect } = require('chai');
const TestHelper = require('../shared/helper');

let owner;
let user1;
let user2;
let user3;
let attestcoin;
let provider;

describe('Attestcoin - Basic ERC20 functions', function () {
    before(async () => {
        [provider, owner, user1, user2, user3] = await TestHelper.setupProviderAndWallet();
    });

    beforeEach(async () => {
        [attestcoin] = await TestHelper.setupContractTesting(owner);
    });

    describe('Attestcoin - ERC20 Token Info', async function () {
        it('Token name is ' + TestHelper.NAME, async () => {
            expect(await attestcoin.name()).to.equal(TestHelper.NAME);
        });
        it('Token symbol is ' + TestHelper.SYMBOLE, async () => {
            expect(await attestcoin.symbol()).to.equal(TestHelper.SYMBOL);
        });
        it('Token decimals is ' + TestHelper.DECIMALS, async () => {
            expect(await attestcoin.decimals()).to.equal(TestHelper.DECIMALS);
        });
        it('Supply verification for total supply as ' + TestHelper.TOTALSUPPLY, async () => {
            expect(await attestcoin.balanceOf(owner.address)).to.equal(TestHelper.TOTALSUPPLY);
            expect(await attestcoin.totalSupply()).to.equal(TestHelper.TOTALSUPPLY);
        });
    });

    describe('Attestcoin - Allowance', async function () {
        const amountToApprove = 100;

        beforeEach(async () => {
            const amountToTransfer = 100;
            await attestcoin.connect(owner).transfer(user1.address, amountToTransfer);
        });
        it('Test approve()', async () => {
            await attestcoin.connect(user1).approve(user2.address, amountToApprove);
            expect((await attestcoin.allowance(user1.address, user2.address)).toString()).to.equal(
                amountToApprove.toString()
            );
        });
    });

    describe('Attestcoin - transfer and transferFrom', async function () {
        const amountToTransfer = 100;

        it('Test transfer() / verify balanceOf owner is -1000', async () => {
            const originalBalance = await attestcoin.balanceOf(owner.address);

            await attestcoin.connect(owner).transfer(user2.address, amountToTransfer);

            expect(await attestcoin.balanceOf(owner.address)).to.equal(
                BigInt(originalBalance) - BigInt(amountToTransfer)
            );
            expect(await attestcoin.balanceOf(user2.address)).to.equal(BigInt(amountToTransfer));
        });

        it('Test transferFrom() / verify balance of owner is -1000', async () => {
            const originalOwnerBalance = await attestcoin.balanceOf(owner.address);
            const originalUser2Balance = await attestcoin.balanceOf(user2.address);

            await attestcoin.connect(owner).approve(user1.address, amountToTransfer);

            await attestcoin.connect(user1).transferFrom(
                owner.address,
                user2.address,
                amountToTransfer
            );

            expect(await attestcoin.balanceOf(owner.address)).to.equal(
                BigInt(originalOwnerBalance) - BigInt(amountToTransfer)
            );
            expect((await attestcoin.balanceOf(user2.address)).toString()).to.equal(
                BigInt(originalUser2Balance) + BigInt(amountToTransfer)
            );
        });
    });

    describe('Attestcoin - burn', async function () {
        const amountToBurn = 100;

        it('Test burn() / verify balanceOf owner is -100', async () => {
            const originalBalance = await attestcoin.balanceOf(owner.address);

            await attestcoin.connect(owner).burn(amountToBurn);

            expect(await attestcoin.balanceOf(owner.address)).to.equal(
                BigInt(originalBalance) - BigInt(amountToBurn)
            );
        });
    });

    describe('Attestcoin - Test expecting failure transfer and transferFrom', async function () {
        const amountToTransfer = 100;

        it('Test transfer() without balance', async () => {
            const originalUser1Balance = await attestcoin.balanceOf(user1.address);

            await expect(attestcoin.connect(user1).transfer(user2.address, amountToTransfer)).to.be.revertedWithCustomError(attestcoin, TestHelper.ErrorMessages.INSUFFICIENT_BALANCE_CODE);
            expect(await attestcoin.balanceOf(user1.address)).to.equal(BigInt(originalUser1Balance));
        });

        it('Test transferFrom() without allowance', async () => {
            const originalUser1Balance = await attestcoin.balanceOf(user1.address);
            const originalUser3Balance = await attestcoin.balanceOf(user3.address);

            await expect(attestcoin.connect(user1).transferFrom(
                user1.address,
                user3.address,
                amountToTransfer
            )).to.be.revertedWithCustomError(attestcoin, TestHelper.ErrorMessages.INSUFFICIENT_ALLOWANCE_CODE);
            expect(await attestcoin.balanceOf(user1.address)).to.equal(BigInt(originalUser1Balance));
            expect(await attestcoin.balanceOf(user3.address)).to.equal(BigInt(originalUser3Balance));
        });

        it('Test transferFrom() without balance', async () => {
            const originalUser1Balance = await attestcoin.balanceOf(user1.address);
            const originalUser3Balance = await attestcoin.balanceOf(user3.address);

            await attestcoin.connect(user1).approve(user2.address, amountToTransfer);

            await expect(attestcoin.connect(user2).transferFrom(
                user1.address,
                user3.address,
                amountToTransfer
            )).to.be.revertedWithCustomError(attestcoin, TestHelper.ErrorMessages.INSUFFICIENT_BALANCE_CODE);
            expect(await attestcoin.balanceOf(user1.address)).to.equal(BigInt(originalUser1Balance));
            expect(await attestcoin.balanceOf(user3.address)).to.equal(BigInt(originalUser3Balance));
        });

        it('Test 2x transferFrom() second transferFrom will fail due to remaining allowance to low', async () => {
            const originalOwnerBalance = await attestcoin.balanceOf(owner.address);
            const originalUser2Balance = await attestcoin.balanceOf(user2.address);

            await attestcoin.connect(owner).approve(user1.address, amountToTransfer);

            await attestcoin.connect(user1).transferFrom(
                owner.address,
                user2.address,
                amountToTransfer
            );

            expect(await attestcoin.balanceOf(owner.address)).to.equal(
                BigInt(originalOwnerBalance) - BigInt(amountToTransfer)
            );
            expect((await attestcoin.balanceOf(user2.address)).toString()).to.equal(
                BigInt(originalUser2Balance) + BigInt(amountToTransfer)
            );

            await expect(attestcoin.connect(user1).transferFrom(
                owner.address,
                user2.address,
                amountToTransfer
            )).to.be.revertedWithCustomError(attestcoin, TestHelper.ErrorMessages.INSUFFICIENT_ALLOWANCE_CODE);
        });
    });

    describe('Attestcoin - Test expecting failure burn', async function () {
        const amountToBurn = 100;

        it('Test burn() without balance', async () => {
            const originalBalance = await attestcoin.balanceOf(owner.address);

            await expect(attestcoin.connect(user1).burn(amountToBurn)).to.be.revertedWithCustomError(attestcoin, TestHelper.ErrorMessages.INSUFFICIENT_BALANCE_CODE);

            expect(await attestcoin.balanceOf(owner.address)).to.equal(BigInt(originalBalance));
        });
    });
});
