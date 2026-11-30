require('dotenv');
const { expect } = require('chai');
const TestHelper = require('../shared/helper');

let owner;
let user1;
let user2;
let user3;
let attestcoin;
let provider;

describe('Attestcoin - Ethless Burn functions', function () {
    before(async () => {
        [provider, owner, user1, user2, user3] = await TestHelper.setupProviderAndWallet();
    });

    beforeEach(async () => {
        [attestcoin] = await TestHelper.setupContractTesting(owner);
    });

    describe('Attestcoin - Regular Ethless Burn', async function () {
        const amountToBurn = TestHelper.getRandomIntInRange(10, 200);

        it('Test Ethless burn', async () => {
            const originalBalance = await attestcoin.balanceOf(owner.address);
            const originalBalanceSubmitter = await attestcoin.balanceOf(user2.address);
            await TestHelper.executePermitFlow(provider, attestcoin, owner, user3, user2, amountToBurn);
            expect(await attestcoin.allowance(owner.address, user3.address)).to.equal(amountToBurn);
            await attestcoin.connect(user3).burnFrom(owner.address, amountToBurn);
            expect(await attestcoin.balanceOf(owner.address)).to.equal(
                BigInt(originalBalance) - BigInt(amountToBurn)
            );
            expect(await attestcoin.balanceOf(user2.address)).to.equal(originalBalanceSubmitter);
            expect(await attestcoin.allowance(owner.address, user3.address)).to.equal(0);
        });

        it('Test Ethless burn lesser than permit', async () => {
            const originalBalance = await attestcoin.balanceOf(owner.address);
            const originalBalanceSubmitter = await attestcoin.balanceOf(user2.address);
            await TestHelper.executePermitFlow(provider, attestcoin, owner, user3, user2, amountToBurn + 1);
            await attestcoin.connect(user3).burnFrom(owner.address, amountToBurn);
            expect(await attestcoin.balanceOf(owner.address)).to.equal(
                BigInt(originalBalance) - BigInt(amountToBurn)
            );
            expect(await attestcoin.balanceOf(user2.address)).to.equal(originalBalanceSubmitter);
            expect(await attestcoin.allowance(owner.address, user3.address)).to.equal(1);
        });

        it('Test Ethless burn with approve', async () => {
            const originalBalance = await attestcoin.balanceOf(owner.address);
            const originalBalanceSubmitter = await attestcoin.balanceOf(user2.address);

            await attestcoin.connect(owner).approve(user3.address, amountToBurn);
            expect(await attestcoin.allowance(owner.address, user3.address)).to.equal(amountToBurn);

            await attestcoin.connect(user3).burnFrom(owner.address, amountToBurn);
            expect(await attestcoin.balanceOf(owner.address)).to.equal(
                BigInt(originalBalance) - BigInt(amountToBurn)
            );
            expect(await attestcoin.balanceOf(user2.address)).to.equal(originalBalanceSubmitter);
            expect(await attestcoin.allowance(owner.address, user3.address)).to.equal(0);
        });

        it('Test Ethless burn lesser than approve', async () => {
            const originalBalance = await attestcoin.balanceOf(owner.address);
            const originalBalanceSubmitter = await attestcoin.balanceOf(user2.address);
            await attestcoin.connect(owner).approve(user3.address, amountToBurn + 1);
            await attestcoin.connect(user3).burnFrom(owner.address, amountToBurn);
            expect(await attestcoin.balanceOf(owner.address)).to.equal(
                BigInt(originalBalance) - BigInt(amountToBurn)
            );
            expect(await attestcoin.balanceOf(user2.address)).to.equal(originalBalanceSubmitter);
            expect(await attestcoin.allowance(owner.address, user3.address)).to.equal(1);
        });

        it('Test Ethless burn with different submitter from permit', async () => {
            const originalBalance = await attestcoin.balanceOf(owner.address);
            const originalBalanceSubmitter = await attestcoin.balanceOf(user2.address);
            await TestHelper.executePermitFlow(provider, attestcoin, owner, user3, user2, amountToBurn);
            await attestcoin.connect(user3).burnFrom(owner.address, amountToBurn);
            expect(await attestcoin.balanceOf(owner.address)).to.equal(
                BigInt(originalBalance) - BigInt(amountToBurn)
            );
            expect(await attestcoin.balanceOf(user2.address)).to.equal(originalBalanceSubmitter);
        });

        it('Test Ethless burn from received amount', async () => {
            await attestcoin.connect(owner).transfer(user1.address, amountToBurn);
            expect(await attestcoin.balanceOf(user1.address)).to.equal(amountToBurn);
            const originalBalanceSubmitter = await attestcoin.balanceOf(user2.address);
            await TestHelper.executePermitFlow(provider, attestcoin, user1, user3, user2, amountToBurn);
            await attestcoin.connect(user3).burnFrom(user1.address, amountToBurn);
            expect(await attestcoin.balanceOf(user1.address)).to.equal(0);
            expect(await attestcoin.balanceOf(user2.address)).to.equal(originalBalanceSubmitter);
        });

        it('Test Ethless burn some of the received amount', async () => {
            await attestcoin.connect(owner).transfer(user1.address, amountToBurn);
            expect(await attestcoin.balanceOf(user1.address)).to.equal(amountToBurn);
            const newAmountToBurn = amountToBurn - 3;
            const originalBalanceSubmitter = await attestcoin.balanceOf(user2.address);
            await TestHelper.executePermitFlow(provider, attestcoin, user1, user3, user2, amountToBurn);
            await attestcoin.connect(user3).burnFrom(user1.address, newAmountToBurn);
            expect(await attestcoin.balanceOf(user1.address)).to.equal(amountToBurn - newAmountToBurn);
            expect(await attestcoin.balanceOf(user2.address)).to.equal(originalBalanceSubmitter);
        });
    });

    describe('Attestcoin - Test expecting failure Ethless Burn', async function () {
        const amountToBurn = TestHelper.getRandomIntInRange(10, 200);

        it('Test Ethless burn when there is no permit', async () => {
            const originalBalance = await attestcoin.balanceOf(owner.address);

            await expect(
                attestcoin.connect(user3).burnFrom(owner.address, amountToBurn)
            ).to.be.reverted;

            expect(await attestcoin.balanceOf(owner.address)).to.equal(BigInt(originalBalance));
        });

        it('Test Ethless self-burning without permit', async () => {
            const originalBalance = await attestcoin.balanceOf(owner.address);
            await expect(
                attestcoin.connect(owner).burnFrom(owner.address, amountToBurn)
            ).to.be.reverted;
            expect(await attestcoin.balanceOf(owner.address)).to.equal(BigInt(originalBalance));
        });

        it('Test Ethless burn more than permit', async () => {
            const originalBalance = await attestcoin.balanceOf(owner.address);
            const permitAmount = amountToBurn - 1;
            await TestHelper.executePermitFlow(provider, attestcoin, owner, user3, user2, permitAmount);
            await expect(
                attestcoin.connect(user3).burnFrom(owner.address, amountToBurn)
            ).to.be.reverted;
            expect(await attestcoin.balanceOf(owner.address)).to.equal(BigInt(originalBalance));

            expect(await attestcoin.allowance(owner.address, user3.address)).to.equal(permitAmount);
        });

        it('Test Ethless burn multiple time than permit', async () => {
            const originalBalance = await attestcoin.balanceOf(owner.address);
            const amountAfterBurn = BigInt(originalBalance) - BigInt(amountToBurn);
            await TestHelper.executePermitFlow(provider, attestcoin, owner, user3, user2, amountToBurn);
            await attestcoin.connect(user3).burnFrom(owner.address, amountToBurn);
            expect(await attestcoin.balanceOf(owner.address)).to.equal(amountAfterBurn);

            expect(await attestcoin.allowance(owner.address, user3.address)).to.equal(0);

            await expect(
                attestcoin.connect(user3).burnFrom(owner.address, 1)
            ).to.be.reverted;
            expect(await attestcoin.balanceOf(owner.address)).to.equal(amountAfterBurn);
        });

        it('Test Ethless burn more than approved', async () => {
            const originalBalance = await attestcoin.balanceOf(owner.address);
            const amountToApprove = amountToBurn - 1;
            await attestcoin.connect(owner).approve(user3.address, amountToApprove);

            await expect(
                attestcoin.connect(user3).burnFrom(owner.address, amountToBurn)
            ).to.be.reverted;
            expect(await attestcoin.balanceOf(owner.address)).to.equal(BigInt(originalBalance));

            expect(await attestcoin.allowance(owner.address, user3.address)).to.equal(amountToApprove);
        });
    });
});
