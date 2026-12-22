import React from 'react';
import Hero from '../components/Hero';
import Services from '../components/Services';
import Partners from '../components/Partners';
import Cta from '../components/Cta';
import FounderSection from '../components/FounderSection';
import NewYearDecorations, { NewYearFooterDecor } from '../components/NewYearDecorations';

interface HomeProps {
    onShowReel?: () => void;
}

const Home: React.FC<HomeProps> = ({ onShowReel }) => {
    return (
        <>
            <NewYearDecorations />
            {/* مساحة محجوزة للزينة فوق الهيرو، عشان مفيش محتوى يتغطى */}
            <div className="h-[110px] md:h-[135px]" aria-hidden="true" />
            <Hero onShowReel={onShowReel} />
            <Services />
            <Partners />
            <Cta />
            <FounderSection />
            <NewYearFooterDecor />
        </>
    );
};

export default Home;
