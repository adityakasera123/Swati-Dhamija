'use client';

import { useState } from 'react';
import { campaigns } from '@/data/content';
import { CustomCursor } from '@/components/ui/CustomCursor';
import { FloatingObjects } from '@/components/ui/FloatingObjects';
import { Loader } from '@/components/sections/Loader';
import { Hero } from '@/components/sections/Hero';
import { Manifesto } from '@/components/sections/Manifesto';
import { WhatIDo } from '@/components/sections/WhatIDo';
import { OpticalTunnel } from '@/components/sections/OpticalTunnel';
import { CampaignFlight } from '@/components/sections/CampaignFlight';
import { AtlBtlSwitch } from '@/components/sections/AtlBtlSwitch';
import { Brands } from '@/components/sections/Brands';
import { WarpedKineticType } from '@/components/sections/WarpedKineticType';
import { Journey } from '@/components/sections/Journey';
import { ImageTrail } from '@/components/ui/ImageTrail';
import { KindWords } from '@/components/sections/KindWords';
import { Contact } from '@/components/sections/Contact';
import { CaseStudyModal } from '@/components/ui/CaseStudyModal';

export function PortfolioExperience() {
  const [activeCampaign, setActiveCampaign] = useState(null);
  const [heroReveal, setHeroReveal] = useState(false);

  return (
    <>
      <CustomCursor />
      <FloatingObjects />
      <Loader onReveal={() => setHeroReveal(true)} />
      <Hero reveal={heroReveal} />
      <Manifesto />
      <WhatIDo />
      <OpticalTunnel />
      <CampaignFlight onSelectCampaign={setActiveCampaign} />
      <AtlBtlSwitch />
      <Brands />
      <WarpedKineticType />
      <Journey />
      <ImageTrail />
      <KindWords />
      <Contact />

      <CaseStudyModal
        campaign={activeCampaign}
        campaigns={campaigns}
        onClose={() => setActiveCampaign(null)}
        onSelect={setActiveCampaign}
      />
    </>
  );
}
