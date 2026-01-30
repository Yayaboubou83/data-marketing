import React, { useState } from 'react';
import DashboardLayout from './components/layout/DashboardLayout';
import AudienceAds from './sections/AudienceAds';
import Cannibalisation from './sections/Cannibalisation';
import DuelCTR from './sections/DuelCTR';
import VuesVsPosition from './sections/VuesVsPosition';
import DepensesVsVentes from './sections/DepensesVsVentes';
import GouffresFinanciers from './sections/GouffresFinanciers';
import OpportunitesCTR from './sections/OpportunitesClickThrough';
import SEOQuickWins from './sections/SEOQuickWins';
import RentabiliteCampagnes from './sections/RentabiliteCampagnes';
import GeoPerformance from './sections/GeoPerformance';
import CoupeBudgetaire from './sections/CoupeBudgetaire';
import PrioritesSEO from './sections/PrioritesSEO';
import Saisonnalite from './sections/Saisonnalite';
import ComportementAchat from './sections/ComportementAchat';
import Synthese from './sections/Synthese';
import './App.css';

const SECTIONS = {
  'audience': AudienceAds,
  'cannibalisation': Cannibalisation,
  'duel_ctr': DuelCTR,
  'vues_position': VuesVsPosition,
  'depenses_ventes': DepensesVsVentes,
  'gouffres': GouffresFinanciers,
  'ctr_opportunities': OpportunitesCTR,
  'seo_quick_wins': SEOQuickWins,
  'rentabilite': RentabiliteCampagnes,
  'geo_perf': GeoPerformance,
  'coupe_budget': CoupeBudgetaire,
  'priorites_seo': PrioritesSEO,
  'saisonnalite': Saisonnalite,
  'achats': ComportementAchat,
  'synthese': Synthese,
};

function App() {
  const [activeTab, setActiveTab] = useState('audience');

  const ActiveComponent = SECTIONS[activeTab];

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
      <ActiveComponent />
    </DashboardLayout>
  );
}

export default App;
