import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy, log } = hre.deployments;

  const deployed = await deploy("Whisper", {
    from: deployer,
    log: true,
  });

  log(`Whisper contract: ${deployed.address}`);
};
export default func;
func.id = "deploy_whisper"; // id required to prevent reexecution
func.tags = ["Whisper"];


