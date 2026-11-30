// SPDX-License-Identifier: Unlicense
pragma solidity ^0.8.0;

import './utils/console.sol';
import './utils/stdlib.sol';
import './utils/test.sol';
import { CheatCodes } from './utils/cheatcodes.sol';

import { Attestcoin } from '../Attestcoin.sol';

import './SharedHelper.t.sol';

contract AttestcoinAuthorizationTest is DSTest, SharedHelper {
    uint8 LOG_LEVEL = 0;

    function setUp() public {
        // Deploy contracts
        initialize_helper(LOG_LEVEL, address(this));
        if (LOG_LEVEL > 0) _changeLogLevel(LOG_LEVEL);
        
        // Transfer some tokens to USER1 for testing
        uint256 transferAmount = 100_000;
        attestcoin.transfer(USER1, transferAmount);
    }

    // Test basic functionality first
    function test_basic_setup() public {
        assertEq(attestcoin.name(), "Attestcoin");
        assertEq(attestcoin.symbol(), "ATC");
        assertTrue(attestcoin.balanceOf(USER1) > 0);
    }

    // Test cancelAuthorization functionality
    function test_cancelAuthorization_success() public {
        uint256 amountToTransfer = 10_000;
        uint256 validAfter = block.timestamp;
        uint256 validBefore = block.timestamp + 1000;
        bytes32 nonce = keccak256(abi.encodePacked("unique_nonce_1"));

        // First, create an authorization
        (uint8 v, bytes32 r, bytes32 s) = eip712_sign_transferWithAuthorization(
            USER1,
            USER1_PRIVATEKEY,
            USER2,
            amountToTransfer,
            nonce,
            validAfter,
            validBefore
        );

        // Cancel the authorization before it's used
        (uint8 cancelV, bytes32 cancelR, bytes32 cancelS) = eip712_sign_cancelAuthorization(
            USER1,
            USER1_PRIVATEKEY,
            nonce
        );

        vm.prank(USER1);
        attestcoin.cancelAuthorization(USER1, nonce, cancelV, cancelR, cancelS);

        // Verify the authorization is canceled by trying to use it
        vm.prank(USER2);
        vm.expectRevert();
        attestcoin.receiveWithAuthorization(
            USER1,
            USER2,
            amountToTransfer,
            validAfter,
            validBefore,
            nonce,
            v,
            r,
            s
        );
    }

    // Test receiveWithAuthorization functionality
    function test_receiveWithAuthorization_success() public {
        uint256 amountToTransfer = 10_000;
        uint256 validAfter = block.timestamp;
        uint256 validBefore = block.timestamp + 1000;
        bytes32 nonce = keccak256(abi.encodePacked("unique_nonce_4"));

        vm.warp(validAfter + 1);

        (uint8 v, bytes32 r, bytes32 s) = eip712_sign_receiveWithAuthorization(
            USER1,
            USER1_PRIVATEKEY,
            USER2,
            amountToTransfer,
            nonce,
            validAfter,
            validBefore
        );

        uint256 originalBalanceUser1 = attestcoin.balanceOf(USER1);
        uint256 originalBalanceUser2 = attestcoin.balanceOf(USER2);

        vm.prank(USER2);
        attestcoin.receiveWithAuthorization(
            USER1,
            USER2,
            amountToTransfer,
            validAfter,
            validBefore,
            nonce,
            v,
            r,
            s
        );

        // Verify balances
        assertEq(attestcoin.balanceOf(USER1), originalBalanceUser1 - amountToTransfer);
        assertEq(attestcoin.balanceOf(USER2), originalBalanceUser2 + amountToTransfer);
    }

    function test_receiveWithAuthorization_wrongRecipient() public {
        uint256 amountToTransfer = 10_000;
        uint256 validAfter = block.timestamp;
        uint256 validBefore = block.timestamp + 1000;
        bytes32 nonce = keccak256(abi.encodePacked("unique_nonce_5"));

        (uint8 v, bytes32 r, bytes32 s) = eip712_sign_receiveWithAuthorization(
            USER1,
            USER1_PRIVATEKEY,
            USER2,
            amountToTransfer,
            nonce,
            validAfter,
            validBefore
        );

        // Try to receive with wrong recipient (USER3 instead of USER2)
        vm.prank(USER3);
        vm.expectRevert();
        attestcoin.receiveWithAuthorization(
            USER1,
            USER2,
            amountToTransfer,
            validAfter,
            validBefore,
            nonce,
            v,
            r,
            s
        );
    }
} 