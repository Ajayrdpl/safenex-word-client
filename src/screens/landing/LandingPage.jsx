import React from "react";
import Hero from "../../components/Screen/Landing/Hero";
import BackGround from "../../components/Screen/Landing/BackGround";
import WhyAIBlockchain from "../../components/Screen/Landing/WhyAIBlockchain ";
import AboutSafenexWorld from "../../components/Screen/Landing/About";
import VisionEcosystem from "../../components/Screen/Landing/VisionEcosystem ";
import SafenexOnboarding from "../../components/Screen/Landing/SafenexOnboarding";
import SafenexIncomePlan from "../../components/Screen/Landing/SafenexIncomePlan";
import JoinMovement from "../../components/Screen/Landing/JoinMovement";
import RobotWatcher from "../../components/Screen/Landing/RobotWatcher";

const LandingPage = () => {
  return (
    <>
      <BackGround />
      <div className="min-h-screen bg-primary text-primary">
        <div className="pt-20 lg:pt-[60px]">
          <Hero />
          <div className="px-4 lg:px-0">
            <RobotWatcher />
            <WhyAIBlockchain />
            <AboutSafenexWorld />
            <VisionEcosystem />
            <SafenexOnboarding />
            <SafenexIncomePlan />
            <JoinMovement />
          </div>
        </div>
      </div>
    </>
  );
};

export default LandingPage;
