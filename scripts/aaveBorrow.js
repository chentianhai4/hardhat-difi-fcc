const { getWeth, AMOUNT } = require("../scripts/getWeth")
const { getNamedAccounts } = require("hardhat")
async function main() {
    await getWeth()
    const { deployer } = await getNamedAccounts()
    //abi and address
    //lending pool address provider: 0xb53c1a33016b2dc2ff3653530bff1848a515c8c5

    const lendingPool = await getLendingPool(deployer)
    console.log(`LendingPool address ${lendingPool.address}`)

    //deposit!
    const wethTokenAddress = "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2"
    //approve
    await approveErc20(wethTokenAddress, lendingPool.address, AMOUNT, deployer)
    console.log("Depositing...")
    await lendingPool.deposit(wethTokenAddress, AMOUNT, deployer, 0)
    console.log("Deposited!")

    //User account data
    let { availableBorrowsETH, totalDebtETH } = await getBorrowUserData(lendingPool, deployer)
    //availableBorrowsETH 借款额度
    const daiPrice = await getDaiPrice()
    const amountDaiToBorrow = availableBorrowsETH.toString() * 0.95 * (1 / daiPrice.toNumber())
    const amountDaiToBorrowWei = ethers.utils.parseEther(amountDaiToBorrow.toString())
    console.log(`You can borrow ${amountDaiToBorrow.toString()} DAI`)

    // const amountDaiToBorrowEth = availableBorrowsETH.mul(95).div(100) // 95% 借款率
    // const amountDaiToBorrowWei = amountDaiToBorrowEth
    //     .mul(ethers.utils.parseEther("1"))
    //     .div(daiPrice)
    // const amountDaiToBorrow = ethers.utils.formatEther(amountDaiToBorrowWei)
    // console.log(`You can borrow ${amountDaiToBorrow} DAI`)

    // // 使用固定的小额借款进行测试
    // const fixedBorrowAmount = ethers.utils.parseEther("1") // 借 1 DAI
    // console.log(`Testing with fixed amount: 1 DAI`)
    //borrow time
    const daiTokenAddress = "0x6B175474E89094C44Da98b954EedeAC495271d0F" //DAI的主网合约地址
    await borrowDai(daiTokenAddress, lendingPool, amountDaiToBorrowWei, deployer)
    await getBorrowUserData(lendingPool, deployer)

    //repay time
    await repay(amountDaiToBorrowWei, daiTokenAddress, lendingPool, deployer)
    await getBorrowUserData(lendingPool, deployer)
}

// get lending pool采用lending pool address provider的方式动态获取，
// 没有通过硬编码的方式使用固定的lending pool地址：0x7d2768dE32b0b80b7a3454c06BdAc94A69DDc7A9
// 保证了协议的灵活性和可升级性
async function getLendingPool(account) {
    const lendingPoolAddressesProvider = await ethers.getContractAt(
        "ILendingPoolAddressesProvider",
        "0xb53c1a33016b2dc2ff3653530bff1848a515c8c5",
        account
    )
    const lendingPoolAddress = await lendingPoolAddressesProvider.getLendingPool()
    const lendingPool = await ethers.getContractAt("ILendingPool", lendingPoolAddress, account)
    return lendingPool
}

//在调用approve函数时候用了通用的ERC20接口，是出于兼容性考虑的，
// 如果只有Weth的approve函数，可以用Weth的ABI（“IWeth”）
//如果想要在其他ERC20代币上进行类似的操作，这种通用的方式会更方便
//比如，要对DAI进行授权的话，只需要在main函数里面调用：await approveErc20(daiAddress, lendingPool.address, daiAmount, deployer)

async function approveErc20(erc20Address, spenderAddress, amountToSpend, account) {
    const erc20Token = await ethers.getContractAt("IERC20", erc20Address, account)
    const tx = await erc20Token.approve(spenderAddress, amountToSpend)
    await tx.wait(1)
    console.log(
        `Approved ${ethers.utils.formatEther(
            amountToSpend
        )} tokens of ${erc20Address} to ${spenderAddress}`
    )
}

async function borrowDai(daiAddress, lendingpool, amountDaiToBorrowWei, account) {
    const borrowTx = await lendingpool.borrow(daiAddress, amountDaiToBorrowWei, 2, 0, account) //1是stable rate，2是variable rate
    await borrowTx.wait(1)
    console.log(`You've borrowed ${ethers.utils.formatEther(amountDaiToBorrowWei)} DAI!`)
}
async function getDaiPrice() {
    const daiEthPriceFeed = await ethers.getContractAt(
        "AggregatorV3Interface",
        "0x773616E4d11A78F511299002da57A0a94577F1f4"
    )
    const price = (await daiEthPriceFeed.latestRoundData())[1] //getRoundData()[1]是answer，也就是返回的price
    console.log(`The DAI/ETH price is ${ethers.utils.formatEther(price)}`)
    return price
}
async function getBorrowUserData(lendingPool, account) {
    const {
        totalCollateralETH,
        totalDebtETH,
        availableBorrowsETH
    } = await lendingPool.getUserAccountData(account)
    console.log(`You have ${ethers.utils.formatEther(totalCollateralETH)} worth of ETH deposited.`)
    console.log(`You have ${ethers.utils.formatEther(totalDebtETH)} worth of ETH borrowed.`)
    console.log(`You can borrow ${ethers.utils.formatEther(availableBorrowsETH)} worth of ETH.`)
    return {
        availableBorrowsETH,
        totalDebtETH
    }
}

async function repay(amount, daiAddress, lendingPool, account) {
    //approve first
    await approveErc20(daiAddress, lendingPool.address, amount, account)
    const repayTx = await lendingPool.repay(daiAddress, amount, 2, account) //1是stable rate，2是variable rate
    await repayTx.wait(1)
    console.log("Repaid!")
}

main()
    .then(() => process.exit(0))
    .catch(error => {
        console.error(error)
        process.exit(1)
    })
