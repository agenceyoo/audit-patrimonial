/* ========================================
   AUDIT PATRIMONIAL - Application
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
    const app = new AuditPatrimonial();
    app.init();
});

class AuditPatrimonial {
    constructor() {
        this.currentStep = 1;
        this.totalSteps = 6;
        this.completedSteps = new Set();
    }

    init() {
        this.bindNavigation();
        this.bindFormDynamics();
        this.bindMobileMenu();
        this.bindModuleSwitcher();
        this.bindDeclarationModule();
        this.updateUI();

        // Configure pdf.js worker
        if (window.pdfjsLib) {
            pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        }
    }

    // ========================================
    // Navigation
    // ========================================

    bindNavigation() {
        document.getElementById('btnNext').addEventListener('click', () => this.nextStep());
        document.getElementById('btnPrev').addEventListener('click', () => this.prevStep());
        document.getElementById('btnAnalyse').addEventListener('click', () => this.runAnalysis());
        document.getElementById('btnModifier').addEventListener('click', () => this.backToForm());
        document.getElementById('btnImprimer').addEventListener('click', () => window.print());

        // Logo/title reset
        document.querySelector('.logo').addEventListener('click', () => this.resetForm());

        document.querySelectorAll('.step-item').forEach(item => {
            item.addEventListener('click', () => {
                const step = parseInt(item.dataset.step);
                if (step <= this.currentStep || this.completedSteps.has(step - 1)) {
                    this.goToStep(step);
                }
            });
        });
    }

    nextStep() {
        if (this.currentStep < this.totalSteps) {
            this.completedSteps.add(this.currentStep);
            this.currentStep++;
            this.updateUI();
        }
    }

    prevStep() {
        if (this.currentStep > 1) {
            this.currentStep--;
            this.updateUI();
        }
    }

    goToStep(step) {
        this.completedSteps.add(this.currentStep);
        this.currentStep = step;
        this.updateUI();
    }

    updateUI() {
        // Update form steps
        document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));
        const activeStep = document.querySelector(`.form-step[data-step="${this.currentStep}"]`);
        if (activeStep) activeStep.classList.add('active');

        // Update sidebar
        document.querySelectorAll('.step-item').forEach(item => {
            const step = parseInt(item.dataset.step);
            item.classList.remove('active', 'completed');
            if (step === this.currentStep) item.classList.add('active');
            else if (this.completedSteps.has(step)) item.classList.add('completed');
        });

        // Update buttons
        document.getElementById('btnPrev').style.visibility = this.currentStep > 1 ? 'visible' : 'hidden';
        const isLast = this.currentStep === this.totalSteps;
        document.getElementById('btnNext').style.display = isLast ? 'none' : 'inline-flex';
        document.getElementById('btnAnalyse').style.display = isLast ? 'inline-flex' : 'none';

        // Update progress
        const pct = (this.currentStep / this.totalSteps) * 100;
        document.getElementById('progressFill').style.width = pct + '%';
        document.getElementById('progressText').textContent = `Étape ${this.currentStep} sur ${this.totalSteps}`;

        // Scroll to top
        document.querySelector('.main-content').scrollTo(0, 0);
    }

    backToForm() {
        document.getElementById('resultsSection').style.display = 'none';
        document.getElementById('auditForm').style.display = 'block';
        document.querySelector('.form-nav').style.display = 'flex';
        document.querySelector('.main-header').style.display = 'flex';
    }

    resetForm() {
        // Reset all form fields
        document.getElementById('auditForm').reset();
        document.getElementById('biensLocatifsContainer').innerHTML = '';

        // Reset state
        this.currentStep = 1;
        this.completedSteps.clear();

        // Switch to audit module
        this.switchModule('audit');

        // Hide results, show form
        document.getElementById('resultsSection').style.display = 'none';
        document.getElementById('auditForm').style.display = 'block';
        document.querySelector('.form-nav').style.display = 'flex';
        document.querySelector('.main-header').style.display = 'flex';

        // Update UI
        this.updateUI();
    }

    // ========================================
    // Form Dynamics
    // ========================================

    bindFormDynamics() {
        // Show/hide regime matrimonial
        const sitFam = document.getElementById('situationFamiliale');
        sitFam.addEventListener('change', () => {
            const show = ['marie', 'pacse'].includes(sitFam.value);
            document.getElementById('regimeGroup').style.display = show ? '' : 'none';
            const conjGroup = document.getElementById('revenuConjointGroup');
            if (conjGroup) conjGroup.style.display = show ? '' : 'none';
        });
        sitFam.dispatchEvent(new Event('change'));

        // Show/hide RP fields
        const rpStatut = document.getElementById('rpStatut');
        rpStatut.addEventListener('change', () => {
            document.querySelectorAll('.rp-proprio').forEach(el => {
                el.style.display = rpStatut.value === 'proprietaire' ? '' : 'none';
            });
            document.querySelectorAll('.rp-locataire').forEach(el => {
                el.style.display = rpStatut.value === 'locataire' ? '' : 'none';
            });
        });
        rpStatut.dispatchEvent(new Event('change'));

        // Biens locatifs
        const nbBiens = document.getElementById('nbBiensLocatifs');
        nbBiens.addEventListener('change', () => this.renderBiensLocatifs(parseInt(nbBiens.value) || 0));
    }

    renderBiensLocatifs(n) {
        const container = document.getElementById('biensLocatifsContainer');
        container.innerHTML = '';
        for (let i = 0; i < n; i++) {
            container.innerHTML += `
                <div class="bien-locatif-card">
                    <h4>Bien locatif ${i + 1}</h4>
                    <div class="bien-locatif-grid">
                        <div class="form-group">
                            <label>Valeur estimée</label>
                            <div class="input-suffix">
                                <input type="number" name="il_valeur_${i}" min="0" step="1000" value="0"><span>€</span>
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Loyer annuel brut</label>
                            <div class="input-suffix">
                                <input type="number" name="il_loyer_${i}" min="0" step="100" value="0"><span>€</span>
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Charges annuelles</label>
                            <div class="input-suffix">
                                <input type="number" name="il_charges_${i}" min="0" step="100" value="0"><span>€</span>
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Capital restant dû</label>
                            <div class="input-suffix">
                                <input type="number" name="il_credit_${i}" min="0" step="100" value="0"><span>€</span>
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Mensualité crédit</label>
                            <div class="input-suffix">
                                <input type="number" name="il_mensualite_${i}" min="0" step="10" value="0"><span>€</span>
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Régime fiscal</label>
                            <select name="il_regime_${i}">
                                <option value="micro_foncier">Micro-foncier</option>
                                <option value="reel">Réel</option>
                                <option value="lmnp_micro">LMNP micro-BIC</option>
                                <option value="lmnp_reel">LMNP réel</option>
                            </select>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    // ========================================
    // Mobile Menu
    // ========================================

    bindMobileMenu() {
        const toggle = document.getElementById('menuToggle');
        const sidebar = document.getElementById('sidebar');
        toggle.addEventListener('click', () => sidebar.classList.toggle('open'));
        sidebar.addEventListener('click', (e) => {
            if (e.target.closest('.step-item')) sidebar.classList.remove('open');
        });
    }

    // ========================================
    // Data Collection
    // ========================================

    collectData() {
        const val = (id) => parseFloat(document.getElementById(id)?.value) || 0;
        const str = (id) => document.getElementById(id)?.value || '';

        const sitFam = str('situationFamiliale');
        const isCouple = ['marie', 'pacse'].includes(sitFam);
        const nbEnfants = val('nbEnfantsCharge');
        const parentIsole = str('parentIsole') === 'oui';

        // Parts fiscales
        let parts = isCouple ? 2 : 1;
        if (nbEnfants >= 1) parts += 0.5;
        if (nbEnfants >= 2) parts += 0.5;
        if (nbEnfants >= 3) parts += (nbEnfants - 2) * 1;
        if (parentIsole && nbEnfants > 0 && !isCouple) parts += 0.5;

        // Revenus
        const revenuNet = val('revenuNet');
        const revenuConjoint = isCouple ? val('revenuConjoint') : 0;
        const revenusFonciers = val('revenusFonciers');
        const revenusCapitaux = val('revenusCapitaux');
        const plusValues = val('plusValues');
        const pensionsRecues = val('pensionsRecues');
        const autresRevenus = val('autresRevenus');
        const revenuTotal = revenuNet + revenuConjoint + revenusFonciers + revenusCapitaux + plusValues + pensionsRecues + autresRevenus;

        // Épargne
        const livretA = val('livretA');
        const ldds = val('ldds');
        const lep = val('lep');
        const pel = val('pel');
        const avMontant = val('avMontant');
        const avPartFondsEuros = val('avPartFondsEuros');
        const avAnciennete = str('avAnciennete');
        const pea = val('pea');
        const compteTitres = val('compteTitres');
        const per = val('per');
        const versementPerAnnuel = val('versementPerAnnuel');
        const crypto = val('crypto');
        const autresPlacements = val('autresPlacements');

        const epargneLiquide = livretA + ldds + lep;
        const epargneTotale = epargneLiquide + pel + avMontant + pea + compteTitres + per + crypto + autresPlacements;

        // Immobilier
        const rpStatut = str('rpStatut');
        const rpValeur = rpStatut === 'proprietaire' ? val('rpValeur') : 0;
        const rpCreditRestant = rpStatut === 'proprietaire' ? val('rpCreditRestant') : 0;
        const rpMensualite = rpStatut === 'proprietaire' ? val('rpMensualite') : 0;
        const loyer = rpStatut === 'locataire' ? val('loyer') : 0;

        const nbBiens = parseInt(document.getElementById('nbBiensLocatifs')?.value) || 0;
        let biensLocatifs = [];
        let ilValeurTotale = 0;
        let ilCreditTotal = 0;
        let ilMensualitesTotal = 0;
        let ilLoyerTotal = 0;
        for (let i = 0; i < nbBiens; i++) {
            const bien = {
                valeur: parseFloat(document.querySelector(`[name="il_valeur_${i}"]`)?.value) || 0,
                loyer: parseFloat(document.querySelector(`[name="il_loyer_${i}"]`)?.value) || 0,
                charges: parseFloat(document.querySelector(`[name="il_charges_${i}"]`)?.value) || 0,
                credit: parseFloat(document.querySelector(`[name="il_credit_${i}"]`)?.value) || 0,
                mensualite: parseFloat(document.querySelector(`[name="il_mensualite_${i}"]`)?.value) || 0,
                regime: document.querySelector(`[name="il_regime_${i}"]`)?.value || 'micro_foncier'
            };
            biensLocatifs.push(bien);
            ilValeurTotale += bien.valeur;
            ilCreditTotal += bien.credit;
            ilMensualitesTotal += bien.mensualite;
            ilLoyerTotal += bien.loyer;
        }

        const scpiMontant = val('scpiMontant');
        const scpiRendement = val('scpiRendement');

        const patrimoineImmoBrut = rpValeur + ilValeurTotale + scpiMontant;
        const dettesImmo = rpCreditRestant + ilCreditTotal;

        // Charges
        const chargesFixes = val('chargesFixes');
        const depensesCourantes = val('depensesCourantes');
        const creditConsoMensualite = val('creditConsoMensualite');
        const creditConsoRestant = val('creditConsoRestant');
        const pensionVersee = val('pensionVersee');
        const epargneActuelleMensuelle = val('epargneActuelleMensuelle');

        const totalMensualitesCredit = rpMensualite + ilMensualitesTotal + creditConsoMensualite;
        const chargesMensuellesTotales = chargesFixes + depensesCourantes + loyer + totalMensualitesCredit + pensionVersee;

        const dettesTotales = dettesImmo + creditConsoRestant;
        const patrimoineBrut = epargneTotale + patrimoineImmoBrut;
        const patrimoineNet = patrimoineBrut - dettesTotales;

        // Objectifs
        const objectifs = Array.from(document.querySelectorAll('input[name="objectifs"]:checked')).map(cb => cb.value);
        const horizonPlacement = str('horizonPlacement');
        const profilRisque = str('profilRisque');

        // Calcul date naissance / âge
        const dateNaissance = str('dateNaissance');
        let age = 0;
        if (dateNaissance) {
            const birth = new Date(dateNaissance);
            const today = new Date();
            age = today.getFullYear() - birth.getFullYear();
            const m = today.getMonth() - birth.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
        }

        return {
            // Perso
            nom: str('nom'), prenom: str('prenom'), age, dateNaissance,
            sitFam, isCouple, nbEnfants, parentIsole, parts,
            statut: str('statut'),
            // Revenus
            revenuNet, revenuConjoint, revenusFonciers, revenusCapitaux,
            plusValues, pensionsRecues, autresRevenus, revenuTotal,
            // Epargne
            livretA, ldds, lep, pel, avMontant, avPartFondsEuros, avAnciennete,
            pea, compteTitres, per, versementPerAnnuel, crypto, autresPlacements,
            epargneLiquide, epargneTotale,
            // Immo
            rpStatut, rpValeur, rpCreditRestant, rpMensualite, loyer,
            biensLocatifs, nbBiens, ilValeurTotale, ilCreditTotal, ilMensualitesTotal, ilLoyerTotal,
            scpiMontant, scpiRendement,
            patrimoineImmoBrut, dettesImmo,
            // Charges
            chargesFixes, depensesCourantes, creditConsoMensualite, creditConsoRestant,
            pensionVersee, epargneActuelleMensuelle,
            totalMensualitesCredit, chargesMensuellesTotales, dettesTotales,
            patrimoineBrut, patrimoineNet,
            // Objectifs
            objectifs, horizonPlacement, profilRisque
        };
    }

    // ========================================
    // Analysis Engine
    // ========================================

    runAnalysis() {
        const data = this.collectData();
        const results = this.analyze(data);
        this.renderResults(data, results);

        document.getElementById('auditForm').style.display = 'none';
        document.querySelector('.form-nav').style.display = 'none';
        document.querySelector('.main-header').style.display = 'none';
        document.getElementById('resultsSection').style.display = 'block';
        document.querySelector('.main-content').scrollTo(0, 0);
    }

    analyze(d) {
        const r = {};

        // ---- IMPÔT SUR LE REVENU (barème 2025) ----
        const revenuImposable = d.revenuTotal - (d.pensionVersee * 12);
        const quotient = Math.max(0, revenuImposable / d.parts);

        const tranches = [
            { seuil: 11497, taux: 0 },
            { seuil: 29315, taux: 0.11 },
            { seuil: 83823, taux: 0.30 },
            { seuil: 180294, taux: 0.41 },
            { seuil: Infinity, taux: 0.45 }
        ];

        let impotParPart = 0;
        let prev = 0;
        let tmi = 0;
        for (const t of tranches) {
            if (quotient > prev) {
                const tranche = Math.min(quotient, t.seuil) - prev;
                impotParPart += tranche * t.taux;
                if (quotient > prev) tmi = t.taux;
            }
            prev = t.seuil;
        }

        r.impotBrut = Math.round(impotParPart * d.parts);
        r.tmi = tmi;
        r.revenuImposable = revenuImposable;
        r.tauxEffectif = revenuImposable > 0 ? r.impotBrut / revenuImposable : 0;

        // ---- TAUX D'ENDETTEMENT ----
        const revenuMensuel = d.revenuTotal / 12;
        r.tauxEndettement = revenuMensuel > 0 ? d.totalMensualitesCredit / revenuMensuel : 0;

        // ---- CAPACITE D'EPARGNE ----
        const revenuMensuelNet = (d.revenuTotal - r.impotBrut) / 12;
        r.resteAVivre = revenuMensuelNet - d.chargesMensuellesTotales - d.epargneActuelleMensuelle;
        r.tauxEpargne = revenuMensuelNet > 0 ? d.epargneActuelleMensuelle / revenuMensuelNet : 0;

        // ---- EPARGNE DE PRECAUTION ----
        const chargesMois = d.chargesMensuellesTotales + d.epargneActuelleMensuelle;
        r.epargnePrecautionRecommandee = chargesMois * 6;
        r.epargnePrecautionActuelle = d.epargneLiquide;
        r.epargnePrecautionOk = d.epargneLiquide >= chargesMois * 3;

        // ---- ALLOCATION D'ACTIFS ----
        if (d.patrimoineBrut > 0) {
            r.allocationActuelle = {
                liquidite: d.epargneLiquide + d.pel,
                obligataire: d.avMontant * (d.avPartFondsEuros / 100),
                actions: d.pea + d.compteTitres + d.avMontant * ((100 - d.avPartFondsEuros) / 100),
                immobilier: d.patrimoineImmoBrut,
                retraite: d.per,
                autres: d.crypto + d.autresPlacements
            };
        } else {
            r.allocationActuelle = { liquidite: 0, obligataire: 0, actions: 0, immobilier: 0, retraite: 0, autres: 0 };
        }

        // Allocation recommandée selon profil
        const allocations = {
            prudent:    { liquidite: 15, obligataire: 35, actions: 15, immobilier: 30, retraite: 5, autres: 0 },
            equilibre:  { liquidite: 10, obligataire: 20, actions: 30, immobilier: 30, retraite: 10, autres: 0 },
            dynamique:  { liquidite: 5,  obligataire: 10, actions: 45, immobilier: 25, retraite: 10, autres: 5 }
        };
        r.allocationRecommandee = allocations[d.profilRisque] || allocations.equilibre;

        // ---- OPTIMISATION PER ----
        const plafondPer10pct = Math.round(d.revenuTotal * 0.10);
        const plafondPerMin = 4399;
        const plafondPerMax = 37094;
        r.plafondPer = Math.max(plafondPerMin, Math.min(plafondPer10pct, plafondPerMax));
        r.versementPerOptimal = Math.max(0, r.plafondPer - d.versementPerAnnuel);
        r.economieFiscalePer = Math.round(r.versementPerOptimal * r.tmi);

        // ---- LIVRETS REGLEMENTÉS ----
        r.livretADispo = Math.max(0, 22950 - d.livretA);
        r.lddsDispo = Math.max(0, 12000 - d.ldds);

        // ---- RECOMMANDATIONS ----
        r.recommandations = this.generateRecommandations(d, r);

        return r;
    }

    generateRecommandations(d, r) {
        const recs = [];

        // Épargne de précaution
        if (!r.epargnePrecautionOk) {
            const manque = Math.round(r.epargnePrecautionRecommandee - r.epargnePrecautionActuelle);
            recs.push({
                priority: 'high',
                title: 'Constituer une épargne de précaution',
                text: `Votre épargne liquide (${this.fmt(d.epargneLiquide)}) est insuffisante. Il est recommandé de disposer de 3 à 6 mois de charges, soit environ ${this.fmt(r.epargnePrecautionRecommandee)}. Il vous manque environ ${this.fmt(manque)}.`,
                impact: `Objectif : ${this.fmt(r.epargnePrecautionRecommandee)}`
            });
        }

        // Taux d'endettement
        if (r.tauxEndettement > 0.35) {
            recs.push({
                priority: 'high',
                title: 'Taux d\'endettement élevé',
                text: `Votre taux d'endettement est de ${(r.tauxEndettement * 100).toFixed(1)}%, au-dessus du seuil recommandé de 33%. Envisagez de rembourser vos crédits à la consommation en priorité ou de renégocier vos emprunts.`,
                impact: `Taux actuel : ${(r.tauxEndettement * 100).toFixed(1)}%`
            });
        }

        // Optimisation PER
        if (r.versementPerOptimal > 1000 && r.tmi >= 0.30) {
            recs.push({
                priority: 'high',
                title: 'Optimiser vos versements PER',
                text: `Avec un TMI à ${(r.tmi * 100)}%, vous pouvez encore verser ${this.fmt(r.versementPerOptimal)} sur votre PER et économiser ${this.fmt(r.economieFiscalePer)} d'impôt sur le revenu. Le plafond annuel de déduction est de ${this.fmt(r.plafondPer)}.`,
                impact: `Économie fiscale : ${this.fmt(r.economieFiscalePer)} / an`
            });
        } else if (r.versementPerOptimal > 500 && r.tmi >= 0.11) {
            recs.push({
                priority: 'medium',
                title: 'Envisager des versements PER',
                text: `Vous pouvez verser jusqu'à ${this.fmt(r.versementPerOptimal)} supplémentaires sur un PER pour une économie fiscale de ${this.fmt(r.economieFiscalePer)}. L'avantage sera d'autant plus intéressant si votre TMI augmente.`,
                impact: `Économie fiscale : ${this.fmt(r.economieFiscalePer)} / an`
            });
        }

        // Livrets réglementés non remplis
        if (r.livretADispo > 1000) {
            recs.push({
                priority: 'medium',
                title: 'Maximiser votre Livret A',
                text: `Il vous reste ${this.fmt(r.livretADispo)} de disponible sur votre Livret A (plafond 22 950 €). Cette épargne est exonérée d'impôt et disponible à tout moment.`,
                impact: `Capacité restante : ${this.fmt(r.livretADispo)}`
            });
        }

        if (r.lddsDispo > 1000) {
            recs.push({
                priority: 'low',
                title: 'Compléter votre LDDS',
                text: `Votre LDDS n'est pas au plafond. Vous pouvez y placer encore ${this.fmt(r.lddsDispo)} (plafond 12 000 €), bénéficiant de la même exonération fiscale que le Livret A.`,
                impact: `Capacité restante : ${this.fmt(r.lddsDispo)}`
            });
        }

        // Assurance-vie
        if (d.avMontant === 0 && d.epargneTotale > 10000) {
            recs.push({
                priority: 'high',
                title: 'Ouvrir un contrat d\'assurance-vie',
                text: `L'assurance-vie est un outil incontournable de la gestion patrimoniale : fiscalité avantageuse après 8 ans (abattement de 4 600 € / 9 200 € pour un couple), transmission optimisée (152 500 € par bénéficiaire exonérés), et flexibilité de placement. Prenez date dès que possible.`,
                impact: 'Avantage fiscal après 8 ans'
            });
        } else if (d.avMontant > 0 && d.avAnciennete === 'moins4') {
            recs.push({
                priority: 'low',
                title: 'Conserver votre assurance-vie',
                text: `Votre contrat a moins de 4 ans. La fiscalité sera optimale après 8 ans de détention. Continuez à alimenter régulièrement ce contrat pour bénéficier du meilleur cadre fiscal à terme.`,
                impact: 'Fiscalité optimale après 8 ans'
            });
        }

        if (d.avMontant > 0 && d.avPartFondsEuros > 80 && d.profilRisque !== 'prudent' && d.horizonPlacement !== 'court') {
            recs.push({
                priority: 'medium',
                title: 'Diversifier votre assurance-vie',
                text: `Votre assurance-vie est investie à ${d.avPartFondsEuros}% en fonds euros. Pour un profil ${d.profilRisque} avec un horizon ${d.horizonPlacement === 'long' ? 'long terme' : 'moyen terme'}, envisagez d'augmenter la part en unités de compte pour améliorer le rendement potentiel.`,
                impact: 'Rendement potentiel supérieur'
            });
        }

        // PEA
        if (d.pea === 0 && d.profilRisque !== 'prudent' && d.horizonPlacement !== 'court') {
            recs.push({
                priority: 'medium',
                title: 'Ouvrir un PEA',
                text: `Le PEA offre une exonération d'impôt sur les plus-values après 5 ans (hors prélèvements sociaux). C'est l'enveloppe idéale pour investir en actions européennes. Le plafond de versement est de 150 000 €. Prenez date rapidement.`,
                impact: 'Exonération IR après 5 ans'
            });
        }

        // Diversification
        const totalFinancier = d.epargneTotale;
        if (totalFinancier > 0 && d.patrimoineImmoBrut > 0) {
            const pctImmo = d.patrimoineImmoBrut / d.patrimoineBrut;
            if (pctImmo > 0.7) {
                recs.push({
                    priority: 'medium',
                    title: 'Rééquilibrer patrimoine : surexposition immobilière',
                    text: `L'immobilier représente ${(pctImmo * 100).toFixed(0)}% de votre patrimoine brut. Cette concentration présente un risque. Diversifiez progressivement vers des placements financiers (assurance-vie, PEA, SCPI en pierre-papier).`,
                    impact: `Immobilier : ${(pctImmo * 100).toFixed(0)}% du patrimoine`
                });
            }
        }

        // Transmission
        if (d.objectifs.includes('transmettre') && d.nbEnfants > 0) {
            recs.push({
                priority: 'medium',
                title: 'Préparer la transmission',
                text: `Chaque parent peut donner jusqu'à 100 000 € par enfant tous les 15 ans en franchise de droits. L'assurance-vie permet également de transmettre jusqu'à 152 500 € par bénéficiaire hors succession. Anticipez pour optimiser la fiscalité.`,
                impact: `Abattement : ${this.fmt(100000 * d.nbEnfants)} par parent`
            });
        }

        // Capacité d'épargne
        if (r.tauxEpargne < 0.10 && d.revenuTotal > 30000) {
            recs.push({
                priority: 'medium',
                title: 'Augmenter votre effort d\'épargne',
                text: `Votre taux d'épargne est de ${(r.tauxEpargne * 100).toFixed(1)}%. L'objectif recommandé est d'épargner au moins 10 à 20% de vos revenus nets. Mettez en place des virements automatiques en début de mois.`,
                impact: `Taux actuel : ${(r.tauxEpargne * 100).toFixed(1)}%`
            });
        }

        // Retraite
        if (d.objectifs.includes('preparer_retraite') && d.age >= 40 && d.per === 0) {
            recs.push({
                priority: 'high',
                title: 'Anticiper votre retraite',
                text: `À ${d.age} ans, il est important de commencer à préparer votre retraite. Ouvrez un PER pour bénéficier de l'avantage fiscal à l'entrée (déduction du revenu imposable) et constituez un capital complémentaire. Plus vous commencez tôt, moins l'effort sera important.`,
                impact: 'Déduction fiscale immédiate'
            });
        }

        // Crédits conso
        if (d.creditConsoRestant > 5000) {
            recs.push({
                priority: 'medium',
                title: 'Rembourser les crédits à la consommation',
                text: `Vous avez ${this.fmt(d.creditConsoRestant)} de crédits à la consommation. Ces crédits ont généralement des taux élevés. Si vous disposez d'une épargne excédentaire, envisagez un remboursement anticipé pour réduire le coût total.`,
                impact: `Encours : ${this.fmt(d.creditConsoRestant)}`
            });
        }

        // Protection
        if (d.objectifs.includes('proteger_famille') && d.isCouple) {
            recs.push({
                priority: 'low',
                title: 'Vérifier votre protection familiale',
                text: `Assurez-vous d'avoir une prévoyance adaptée (assurance décès, invalidité) et que vos clauses bénéficiaires d'assurance-vie sont à jour. En régime de communauté, envisagez une clause de préciput pour protéger le conjoint survivant.`,
                impact: 'Protection du conjoint et des enfants'
            });
        }

        // SCPI
        if (d.objectifs.includes('investir_immobilier') && d.scpiMontant === 0 && d.patrimoineBrut > 50000) {
            recs.push({
                priority: 'low',
                title: 'Envisager les SCPI',
                text: `Les SCPI (Sociétés Civiles de Placement Immobilier) permettent d'investir dans l'immobilier à partir de quelques centaines d'euros, avec un rendement moyen de 4 à 5%. C'est une solution de diversification immobilière sans les contraintes de gestion directe.`,
                impact: 'Rendement moyen : 4-5%'
            });
        }

        // Sort by priority
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        recs.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

        return recs;
    }

    // ========================================
    // Render Results
    // ========================================

    renderResults(d, r) {
        const container = document.getElementById('resultsContent');

        // Nom du client
        const clientName = (d.prenom || d.nom) ? `${d.prenom} ${d.nom}`.trim() : '';
        const clientLabel = clientName ? ` — ${clientName}` : '';

        container.innerHTML = `
            ${clientName ? `<p style="color:var(--text-light);margin-bottom:20px;font-size:0.9rem;">Rapport généré le ${new Date().toLocaleDateString('fr-FR')}${clientLabel}${d.age ? `, ${d.age} ans` : ''}</p>` : ''}

            <!-- KPIs -->
            <div class="kpi-grid">
                <div class="kpi-card">
                    <div class="kpi-label">Patrimoine brut</div>
                    <div class="kpi-value">${this.fmt(d.patrimoineBrut)}</div>
                    <div class="kpi-detail">Financier + Immobilier</div>
                </div>
                <div class="kpi-card accent">
                    <div class="kpi-label">Patrimoine net</div>
                    <div class="kpi-value">${this.fmt(d.patrimoineNet)}</div>
                    <div class="kpi-detail">Après déduction des dettes</div>
                </div>
                <div class="kpi-card ${r.tauxEndettement > 0.33 ? 'danger' : 'success'}">
                    <div class="kpi-label">Taux d'endettement</div>
                    <div class="kpi-value">${(r.tauxEndettement * 100).toFixed(1)}%</div>
                    <div class="kpi-detail">Seuil recommandé : 33%</div>
                </div>
                <div class="kpi-card ${r.tmi >= 0.30 ? 'warning' : ''}">
                    <div class="kpi-label">TMI</div>
                    <div class="kpi-value">${(r.tmi * 100).toFixed(0)}%</div>
                    <div class="kpi-detail">Taux marginal d'imposition</div>
                </div>
            </div>

            <!-- Analyse fiscale -->
            <div class="result-card">
                <h3><span class="icon">&#128200;</span> Analyse fiscale</h3>
                <table class="fiscal-table">
                    <thead>
                        <tr><th>Élément</th><th>Montant</th></tr>
                    </thead>
                    <tbody>
                        <tr><td>Revenu net imposable</td><td>${this.fmt(r.revenuImposable)}</td></tr>
                        <tr><td>Nombre de parts fiscales</td><td>${d.parts.toFixed(1)}</td></tr>
                        <tr><td>Quotient familial</td><td>${this.fmt(Math.round(r.revenuImposable / d.parts))}</td></tr>
                        <tr><td>Taux marginal d'imposition (TMI)</td><td>${(r.tmi * 100).toFixed(0)}%</td></tr>
                        <tr><td>Taux effectif d'imposition</td><td>${(r.tauxEffectif * 100).toFixed(1)}%</td></tr>
                        <tr class="total-row"><td>Impôt sur le revenu estimé</td><td>${this.fmt(r.impotBrut)}</td></tr>
                    </tbody>
                </table>
            </div>

            <!-- Répartition patrimoniale -->
            <div class="result-card">
                <h3><span class="icon">&#128202;</span> Répartition du patrimoine</h3>
                <div class="chart-container">
                    <div class="pie-chart-wrapper">
                        ${this.renderPieChart(r.allocationActuelle, d.patrimoineBrut)}
                    </div>
                    <div>
                        <h4 style="font-size:0.9rem;color:var(--text-light);margin-bottom:12px;">Allocation recommandée (profil ${d.profilRisque})</h4>
                        ${this.renderBarChart(r.allocationRecommandee, r.allocationActuelle, d.patrimoineBrut)}
                    </div>
                </div>
            </div>

            <!-- Bilan épargne -->
            <div class="result-card">
                <h3><span class="icon">&#128176;</span> Bilan de l'épargne</h3>
                <table class="fiscal-table">
                    <tbody>
                        <tr><td>Épargne liquide (Livret A + LDDS + LEP)</td><td>${this.fmt(d.epargneLiquide)}</td></tr>
                        <tr><td>Épargne de précaution recommandée (6 mois)</td><td>${this.fmt(r.epargnePrecautionRecommandee)}</td></tr>
                        <tr><td>Statut épargne de précaution</td><td style="color:${r.epargnePrecautionOk ? 'var(--success)' : 'var(--danger)'}">${r.epargnePrecautionOk ? '&#10003; Suffisante' : '&#10007; Insuffisante'}</td></tr>
                        <tr><td>Taux d'épargne mensuel</td><td>${(r.tauxEpargne * 100).toFixed(1)}%</td></tr>
                        <tr><td>Reste à vivre après charges et épargne</td><td>${this.fmt(Math.round(r.resteAVivre))} / mois</td></tr>
                        ${r.versementPerOptimal > 0 ? `<tr><td>Plafond PER disponible</td><td>${this.fmt(r.versementPerOptimal)}</td></tr>` : ''}
                        ${r.economieFiscalePer > 0 ? `<tr><td>Économie fiscale PER potentielle</td><td style="color:var(--success)">${this.fmt(r.economieFiscalePer)} / an</td></tr>` : ''}
                    </tbody>
                </table>
            </div>

            <!-- Recommandations -->
            <div class="result-card">
                <h3><span class="icon">&#128161;</span> Recommandations personnalisées</h3>
                <div class="reco-list">
                    ${r.recommandations.length > 0 ? r.recommandations.map(rec => `
                        <div class="reco-item ${rec.priority}">
                            <div class="reco-priority">${rec.priority === 'high' ? '!' : rec.priority === 'medium' ? '~' : '+'}</div>
                            <div class="reco-content">
                                <h4>${rec.title}</h4>
                                <p>${rec.text}</p>
                                <span class="reco-impact">${rec.impact}</span>
                            </div>
                        </div>
                    `).join('') : '<p style="color:var(--text-light)">Votre situation semble bien optimisée. Aucune recommandation majeure à ce stade.</p>'}
                </div>
            </div>

            <div class="disclaimer">
                <strong>Avertissement</strong>
                Ce rapport est fourni à titre informatif et ne constitue pas un conseil en investissement, fiscal ou juridique.
                Les calculs sont basés sur les données que vous avez saisies et sur le barème fiscal en vigueur.
                Pour une analyse complète et personnalisée, consultez un conseiller en gestion de patrimoine (CGP) ou votre expert-comptable.
                Les données saisies restent strictement sur votre appareil et ne sont ni transmises ni stockées.
            </div>
        `;
    }

    // ========================================
    // Chart Rendering
    // ========================================

    renderPieChart(allocation, total) {
        if (total <= 0) {
            return '<p style="color:var(--text-muted);text-align:center;">Aucun patrimoine à afficher</p>';
        }

        const colors = {
            liquidite: '#0d9488',
            obligataire: '#2563eb',
            actions: '#7c3aed',
            immobilier: '#dc2626',
            retraite: '#f59e0b',
            autres: '#64748b'
        };

        const labels = {
            liquidite: 'Liquidités',
            obligataire: 'Obligataire / Fonds €',
            actions: 'Actions / UC',
            immobilier: 'Immobilier',
            retraite: 'Épargne retraite',
            autres: 'Autres'
        };

        let segments = [];
        let cumul = 0;
        for (const [key, value] of Object.entries(allocation)) {
            if (value > 0) {
                const pct = (value / total) * 100;
                segments.push({ key, value, pct, start: cumul, color: colors[key] });
                cumul += pct;
            }
        }

        // Build conic-gradient
        let gradientParts = [];
        for (const s of segments) {
            gradientParts.push(`${s.color} ${s.start.toFixed(2)}% ${(s.start + s.pct).toFixed(2)}%`);
        }
        const gradient = gradientParts.length > 0
            ? `conic-gradient(${gradientParts.join(', ')})`
            : 'conic-gradient(#e2e8f0 0% 100%)';

        const legendHtml = segments.map(s => `
            <div class="legend-item">
                <span class="legend-color" style="background:${s.color}"></span>
                <span class="legend-label">${labels[s.key]}</span>
                <span class="legend-value">${s.pct.toFixed(1)}%</span>
            </div>
        `).join('');

        return `
            <div class="pie-chart" style="background:${gradient}">
                <div class="pie-center">
                    <span class="pie-center-label">Total</span>
                    <span class="pie-center-value">${this.fmtShort(total)}</span>
                </div>
            </div>
            <div class="chart-legend">${legendHtml}</div>
        `;
    }

    renderBarChart(recommandee, actuelle, total) {
        const labels = {
            liquidite: 'Liquidités',
            obligataire: 'Obligataire',
            actions: 'Actions',
            immobilier: 'Immobilier',
            retraite: 'Retraite',
            autres: 'Autres'
        };

        const colors = {
            liquidite: '#0d9488',
            obligataire: '#2563eb',
            actions: '#7c3aed',
            immobilier: '#dc2626',
            retraite: '#f59e0b',
            autres: '#64748b'
        };

        let html = '<div class="bar-chart">';
        for (const key of Object.keys(recommandee)) {
            const recPct = recommandee[key];
            const actPct = total > 0 ? ((actuelle[key] || 0) / total * 100) : 0;
            html += `
                <div class="bar-item">
                    <span class="bar-label">${labels[key]}</span>
                    <div class="bar-track">
                        <div class="bar-fill" style="width:${Math.min(recPct, 100)}%;background:${colors[key]};opacity:0.3"></div>
                        <div class="bar-fill" style="width:${Math.min(actPct, 100)}%;background:${colors[key]};position:absolute;top:0;left:0;height:100%"></div>
                    </div>
                    <span class="bar-value">${actPct.toFixed(0)}% / ${recPct}%</span>
                </div>
            `;
        }
        html += '</div>';
        html += '<p style="font-size:0.75rem;color:var(--text-muted);margin-top:8px;">Barre pleine = actuel / Barre claire = recommandé</p>';
        return html;
    }

    // ========================================
    // Module Switcher
    // ========================================

    bindModuleSwitcher() {
        document.querySelectorAll('.module-tab').forEach(tab => {
            tab.addEventListener('click', () => this.switchModule(tab.dataset.module));
        });
    }

    switchModule(module) {
        this.currentModule = module;

        // Update tabs
        document.querySelectorAll('.module-tab').forEach(t => t.classList.toggle('active', t.dataset.module === module));

        // Toggle sidebar navs
        document.getElementById('stepsNav').style.display = module === 'audit' ? '' : 'none';
        document.getElementById('declarationNav').style.display = module === 'declaration' ? '' : 'none';

        // Toggle main content
        const auditEls = [document.getElementById('auditForm'), document.querySelector('.form-nav'), document.querySelector('.main-header'), document.getElementById('resultsSection')];
        const declEl = document.getElementById('declarationModule');

        if (module === 'audit') {
            declEl.style.display = 'none';
            document.getElementById('auditForm').style.display = 'block';
            document.querySelector('.form-nav').style.display = 'flex';
            document.querySelector('.main-header').style.display = 'flex';
        } else {
            auditEls.forEach(el => { if (el) el.style.display = 'none'; });
            declEl.style.display = 'block';
        }

        // Close mobile sidebar
        document.getElementById('sidebar').classList.remove('open');
        window.scrollTo(0, 0);
    }

    // ========================================
    // Declaration Module
    // ========================================

    bindDeclarationModule() {
        const zone = document.getElementById('uploadZone');
        const input = document.getElementById('pdfInput');
        if (!zone || !input) return;

        // Drag and drop
        zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('dragover'); });
        zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
        zone.addEventListener('drop', (e) => {
            e.preventDefault();
            zone.classList.remove('dragover');
            const file = e.dataTransfer.files[0];
            if (file && file.type === 'application/pdf') this.handlePDFUpload(file);
        });

        // File input
        input.addEventListener('change', () => {
            if (input.files[0]) this.handlePDFUpload(input.files[0]);
        });

        // Click zone to trigger input
        zone.addEventListener('click', (e) => {
            if (!e.target.closest('.upload-btn')) input.click();
        });

        // Buttons
        document.getElementById('btnDeclBack')?.addEventListener('click', () => this.showDeclStep('upload'));
        document.getElementById('btnDeclAnalyse')?.addEventListener('click', () => this.runDeclarationAnalysis());
        document.getElementById('btnDeclNewFile')?.addEventListener('click', () => this.showDeclStep('upload'));
    }

    async handlePDFUpload(file) {
        const status = document.getElementById('uploadStatus');
        const zone = document.getElementById('uploadZone');

        zone.style.display = 'none';
        status.style.display = 'flex';

        try {
            const text = await this.extractPDFText(file);
            const data = this.parse2042(text);

            if (Object.keys(data.cases).length === 0) {
                // Check if we at least found RFR or impot from the text
                if (data.rfr > 0 || data.impotNet > 0) {
                    // We found some general info even if no specific cases
                    this.declarationData = data;
                    this.renderExtractedData(data);
                    this.showDeclStep('review');
                    return;
                }
                zone.style.display = '';
                status.style.display = 'none';
                const formFieldCount = Object.keys(this._pdfFormFields || {}).length;
                let errMsg = "Aucune donnée fiscale reconnue dans ce PDF.";
                if (formFieldCount > 0) {
                    errMsg += ` ${formFieldCount} champ(s) de formulaire détecté(s) mais aucun ne correspond aux cases fiscales connues.`;
                }
                errMsg += " Vérifiez qu'il s'agit bien d'une déclaration 2042 ou d'un avis d'imposition.";
                this.showUploadError(errMsg);
                console.log('[Audit] Texte extrait (500 premiers car.):', text.substring(0, 500));
                console.log('[Audit] Champs de formulaire PDF:', this._pdfFormFields);
                return;
            }

            // Debug: log everything extracted from the PDF
            console.log('=== [Audit] DEBUG PDF EXTRACTION ===');
            console.log('[Audit] Texte extrait complet:\n', text);
            console.log('[Audit] Champs de formulaire PDF:', JSON.stringify(this._pdfFormFields, null, 2));
            console.log('[Audit] Cases trouvées:', JSON.stringify(data.cases, null, 2));
            console.log('[Audit] Situation:', data.situation, '| Parts:', data.parts, '| RFR:', data.rfr, '| Impôt:', data.impotNet);
            console.log('=== FIN DEBUG ===');

            this.declarationData = data;
            this.renderExtractedData(data);
            this.showDeclStep('review');
        } catch (err) {
            zone.style.display = '';
            status.style.display = 'none';
            this.showUploadError("Erreur lors de la lecture du PDF. Vérifiez que le fichier n'est pas protégé par un mot de passe.");
        }
    }

    showUploadError(msg) {
        let errEl = document.querySelector('.upload-error');
        if (!errEl) {
            errEl = document.createElement('div');
            errEl.className = 'upload-error';
            document.getElementById('uploadZone').parentElement.appendChild(errEl);
        }
        errEl.textContent = msg;
    }

    async extractPDFText(file) {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';
        const formFields = {};

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);

            // 1. Extract visible text content
            const content = await page.getTextContent();
            // Sort items by position (top to bottom, left to right) for better structure
            const items = content.items.filter(item => item.str.trim().length > 0);
            items.sort((a, b) => {
                const dy = b.transform[5] - a.transform[5]; // y descending (PDF coords)
                if (Math.abs(dy) > 5) return dy;
                return a.transform[4] - b.transform[4]; // x ascending
            });
            // Group items by line (similar y position)
            let currentY = null;
            let lineItems = [];
            const lines = [];
            for (const item of items) {
                const y = Math.round(item.transform[5]);
                if (currentY === null || Math.abs(y - currentY) > 5) {
                    if (lineItems.length > 0) lines.push(lineItems.map(i => i.str).join(' '));
                    lineItems = [item];
                    currentY = y;
                } else {
                    lineItems.push(item);
                }
            }
            if (lineItems.length > 0) lines.push(lineItems.map(i => i.str).join(' '));
            fullText += lines.join('\n') + '\n';

            // 2. Extract form fields (AcroForm annotations)
            try {
                const annotations = await page.getAnnotations();
                for (const annot of annotations) {
                    if (annot.fieldType === 'Tx' || annot.fieldType === 'Ch') {
                        const name = (annot.fieldName || '').toUpperCase().trim();
                        const value = annot.fieldValue;
                        if (name && value !== undefined && value !== null && value !== '') {
                            formFields[name] = String(value);
                        }
                    }
                }
            } catch (e) {
                // Some pages may not have annotations
            }
        }

        // Store form fields for use in parse2042
        this._pdfFormFields = formFields;
        return fullText;
    }

    parse2042(text) {
        // Known cases from the French 2042 tax declaration
        const casesDef = {
            // Situation
            '0CF': { label: 'Nombre de personnes à charge', category: 'Situation familiale' },
            // Traitements et salaires
            '1AJ': { label: 'Salaires - Déclarant 1', category: 'Traitements et salaires' },
            '1BJ': { label: 'Salaires - Déclarant 2', category: 'Traitements et salaires' },
            '1AK': { label: 'Frais réels - Déclarant 1', category: 'Traitements et salaires' },
            '1BK': { label: 'Frais réels - Déclarant 2', category: 'Traitements et salaires' },
            // Pensions
            '1AS': { label: 'Pensions / Retraites - Déclarant 1', category: 'Pensions et retraites' },
            '1BS': { label: 'Pensions / Retraites - Déclarant 2', category: 'Pensions et retraites' },
            // Revenus de capitaux mobiliers
            '2DC': { label: 'Dividendes', category: 'Revenus de capitaux mobiliers' },
            '2TR': { label: 'Intérêts et produits de placement', category: 'Revenus de capitaux mobiliers' },
            '2BH': { label: 'Revenus déjà soumis aux PS', category: 'Revenus de capitaux mobiliers' },
            '2CK': { label: 'Crédit d\'impôt déjà restitué', category: 'Revenus de capitaux mobiliers' },
            // Plus-values
            '3VG': { label: 'Plus-values de cession de valeurs mobilières', category: 'Plus-values' },
            '3VH': { label: 'Moins-values reportables', category: 'Plus-values' },
            // Revenus fonciers
            '4BE': { label: 'Revenus fonciers bruts (micro-foncier)', category: 'Revenus fonciers' },
            '4BA': { label: 'Revenus fonciers nets (régime réel)', category: 'Revenus fonciers' },
            '4BC': { label: 'Déficit foncier imputable', category: 'Revenus fonciers' },
            '4BD': { label: 'Déficits antérieurs non imputés', category: 'Revenus fonciers' },
            // BIC / BNC
            '5KP': { label: 'BIC micro - Recettes brutes', category: 'Revenus professionnels' },
            '5HQ': { label: 'BNC micro - Recettes brutes', category: 'Revenus professionnels' },
            // Charges déductibles
            '6DD': { label: 'Déductions diverses', category: 'Charges déductibles' },
            '6DE': { label: 'CSG déductible', category: 'Charges déductibles' },
            '6GI': { label: 'Pension alimentaire versée (enfant mineur)', category: 'Charges déductibles' },
            '6GJ': { label: 'Pension alimentaire versée (enfant majeur)', category: 'Charges déductibles' },
            '6NS': { label: 'PER - Cotisations déclarant 1', category: 'Épargne retraite (PER)' },
            '6NT': { label: 'PER - Cotisations déclarant 2', category: 'Épargne retraite (PER)' },
            '6OS': { label: 'PER - Plafond non utilisé déclarant 1', category: 'Épargne retraite (PER)' },
            '6OT': { label: 'PER - Plafond non utilisé déclarant 2', category: 'Épargne retraite (PER)' },
            '6PS': { label: 'Plafond épargne retraite - Déclarant 1', category: 'Épargne retraite (PER)' },
            '6PT': { label: 'Plafond épargne retraite - Déclarant 2', category: 'Épargne retraite (PER)' },
            // Réductions et crédits d'impôt
            '7UF': { label: 'Dons aux organismes d\'intérêt général', category: 'Réductions et crédits d\'impôt' },
            '7UH': { label: 'Dons aux organismes d\'aide aux personnes', category: 'Réductions et crédits d\'impôt' },
            '7DB': { label: 'Emploi à domicile - Sommes versées', category: 'Réductions et crédits d\'impôt' },
            '7DL': { label: 'Emploi à domicile - Première année', category: 'Réductions et crédits d\'impôt' },
            '7GA': { label: 'Frais de garde enfant 1 (- de 6 ans)', category: 'Réductions et crédits d\'impôt' },
            '7GB': { label: 'Frais de garde enfant 2 (- de 6 ans)', category: 'Réductions et crédits d\'impôt' },
            '7EA': { label: 'Enfant au collège', category: 'Réductions et crédits d\'impôt' },
            '7EC': { label: 'Enfant au lycée', category: 'Réductions et crédits d\'impôt' },
            '7EF': { label: 'Enfant en études supérieures', category: 'Réductions et crédits d\'impôt' },
        };

        const found = {};
        const normalizedText = text.replace(/\s+/g, ' ');
        const formFields = this._pdfFormFields || {};

        // 1. Try to extract values from PDF form fields first
        for (const [caseId, def] of Object.entries(casesDef)) {
            // Check form fields - field names may contain the case ID
            for (const [fieldName, fieldValue] of Object.entries(formFields)) {
                // Match field names like "1AJ", "C1AJ", "CASE_1AJ", "1AJ_001", etc.
                if (fieldName === caseId ||
                    fieldName.endsWith(caseId) ||
                    fieldName.startsWith(caseId) ||
                    new RegExp(`(?:^|[^A-Z0-9])${caseId}(?:$|[^A-Z0-9])`).test(fieldName)) {
                    const rawValue = fieldValue.trim().replace(/\s/g, '').replace(',', '.');
                    const value = parseFloat(rawValue);
                    if (!isNaN(value) && value > 0) {
                        found[caseId] = value;
                        break;
                    }
                }
            }
        }

        // 2. Also try text-based extraction for values not found via form fields
        for (const [caseId, def] of Object.entries(casesDef)) {
            if (found[caseId]) continue; // Already found via form fields

            const patterns = [
                new RegExp(`${caseId}\\s*[:.]?\\s*([\\d\\s,.]+)`, 'i'),
                new RegExp(`${caseId}\\s+([\\d]+[\\s\\d]*)`, 'i'),
                new RegExp(`(?:case|ligne)?\\s*${caseId}\\s*[:=]?\\s*([\\d\\s,.]+)`, 'i'),
                // Additional patterns for avis d'imposition format
                new RegExp(`${caseId}[^\\d]{0,30}?([\\d][\\d\\s,.]+)`, 'i'),
            ];

            for (const regex of patterns) {
                const match = normalizedText.match(regex);
                if (match) {
                    const rawValue = match[1].trim().replace(/\s/g, '').replace(',', '.');
                    const value = parseFloat(rawValue);
                    if (!isNaN(value) && value > 0) {
                        found[caseId] = value;
                        break;
                    }
                }
            }
        }

        // Detect situation familiale from text
        let situation = 'celibataire';
        if (/mari[ée]/i.test(text)) situation = 'marie';
        else if (/pacs[ée]/i.test(text)) situation = 'pacse';
        else if (/divorc[ée]/i.test(text)) situation = 'divorce';
        else if (/veu[fv]/i.test(text)) situation = 'veuf';

        // Detect number of parts
        let parts = 1;
        const partsMatch = normalizedText.match(/(\d[.,]\d+)\s*part/i);
        if (partsMatch) parts = parseFloat(partsMatch[1].replace(',', '.'));

        // Detect revenu fiscal de référence
        let rfr = 0;
        const rfrMatch = normalizedText.match(/revenu fiscal de r[ée]f[ée]rence\s*[:.]?\s*([\d\s,.]+)/i);
        if (rfrMatch) rfr = parseFloat(rfrMatch[1].trim().replace(/\s/g, '').replace(',', '.')) || 0;

        // Detect impôt net
        let impotNet = 0;
        const impotMatch = normalizedText.match(/imp[ôo]t\s+(?:net\s+)?(?:sur le revenu|à payer)\s*[:.]?\s*([\d\s,.]+)/i);
        if (impotMatch) impotNet = parseFloat(impotMatch[1].trim().replace(/\s/g, '').replace(',', '.')) || 0;

        return { cases: found, casesDef, situation, parts, rfr, impotNet };
    }

    renderExtractedData(data) {
        const container = document.getElementById('extractedDataContent');
        const { cases, casesDef, situation, parts, rfr, impotNet } = data;

        // Group by category
        const grouped = {};
        for (const [caseId, value] of Object.entries(cases)) {
            const def = casesDef[caseId];
            if (!def) continue;
            if (!grouped[def.category]) grouped[def.category] = [];
            grouped[def.category].push({ caseId, label: def.label, value });
        }

        let html = '';

        // Summary info
        html += `<div class="extracted-section">
            <h3>Informations générales</h3>
            <div class="extracted-grid">
                <div class="extracted-field">
                    <span class="case-label">Situation familiale</span>
                    <strong>${{celibataire:'Célibataire',marie:'Marié(e)',pacse:'Pacsé(e)',divorce:'Divorcé(e)',veuf:'Veuf/ve'}[situation] || situation}</strong>
                </div>
                <div class="extracted-field">
                    <span class="case-label">Parts fiscales</span>
                    <strong>${parts}</strong>
                </div>
                ${rfr > 0 ? `<div class="extracted-field">
                    <span class="case-label">Revenu fiscal de référence</span>
                    <strong>${this.fmt(rfr)}</strong>
                </div>` : ''}
                ${impotNet > 0 ? `<div class="extracted-field">
                    <span class="case-label">Impôt net</span>
                    <strong>${this.fmt(impotNet)}</strong>
                </div>` : ''}
            </div>
        </div>`;

        // Cases by category
        for (const [category, fields] of Object.entries(grouped)) {
            html += `<div class="extracted-section">
                <h3>${category}</h3>
                <div class="extracted-grid">
                    ${fields.map(f => `
                        <div class="extracted-field">
                            <span class="case-id">${f.caseId}</span>
                            <span class="case-label">${f.label}</span>
                            <div class="input-suffix">
                                <input type="number" id="decl_${f.caseId}" value="${f.value}" min="0" step="1">
                                <span>€</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>`;
        }

        if (Object.keys(grouped).length === 0) {
            html = `<div class="extracted-section">
                <p style="color:var(--text-light)">Aucune case fiscale identifiée. Vérifiez le document.</p>
            </div>`;
        }

        container.innerHTML = html;
    }

    showDeclStep(step) {
        document.querySelectorAll('.decl-step').forEach(el => el.style.display = 'none');
        const target = document.querySelector(`.decl-step[data-decl-step="${step}"]`);
        if (target) target.style.display = '';

        // Reset upload UI when going back
        if (step === 'upload') {
            document.getElementById('uploadZone').style.display = '';
            document.getElementById('uploadStatus').style.display = 'none';
            const errEl = document.querySelector('.upload-error');
            if (errEl) errEl.remove();
            document.getElementById('pdfInput').value = '';
        }

        // Update sidebar nav
        const steps = ['upload', 'review', 'results'];
        const idx = steps.indexOf(step);
        document.querySelectorAll('.decl-nav-step').forEach((el, i) => {
            el.classList.remove('active', 'completed');
            if (i === idx) el.classList.add('active');
            else if (i < idx) el.classList.add('completed');
        });

        window.scrollTo(0, 0);
    }

    runDeclarationAnalysis() {
        // Re-read edited values from the review form
        const data = this.declarationData;
        for (const caseId of Object.keys(data.cases)) {
            const input = document.getElementById(`decl_${caseId}`);
            if (input) data.cases[caseId] = parseFloat(input.value) || 0;
        }

        const results = this.analyzeDeclaration(data);
        this.renderDeclarationResults(data, results);
        this.showDeclStep('results');
    }

    analyzeDeclaration(data) {
        const c = data.cases;
        const r = {};

        // Reconstitute key amounts
        r.salaires1 = c['1AJ'] || 0;
        r.salaires2 = c['1BJ'] || 0;
        r.fraisReels1 = c['1AK'] || 0;
        r.fraisReels2 = c['1BK'] || 0;
        r.pensions1 = c['1AS'] || 0;
        r.pensions2 = c['1BS'] || 0;
        r.dividendes = c['2DC'] || 0;
        r.interets = c['2TR'] || 0;
        r.plusValues = c['3VG'] || 0;
        r.moinsValues = c['3VH'] || 0;
        r.foncierBrut = c['4BE'] || 0;
        r.foncierNet = c['4BA'] || 0;
        r.deficitFoncier = c['4BC'] || 0;
        r.perDecl1 = c['6NS'] || 0;
        r.perDecl2 = c['6NT'] || 0;
        r.plafondPer1 = c['6PS'] || 0;
        r.plafondPer2 = c['6PT'] || 0;
        r.perNonUtilise1 = c['6OS'] || 0;
        r.perNonUtilise2 = c['6OT'] || 0;
        r.dons = (c['7UF'] || 0) + (c['7UH'] || 0);
        r.emploiDomicile = c['7DB'] || 0;
        r.gardeEnfants = (c['7GA'] || 0) + (c['7GB'] || 0);
        r.pensionVersee = (c['6GI'] || 0) + (c['6GJ'] || 0);

        // Total revenus
        r.totalSalaires = r.salaires1 + r.salaires2;
        r.totalPensions = r.pensions1 + r.pensions2;
        r.totalRevenus = r.totalSalaires + r.totalPensions + r.dividendes + r.interets + r.plusValues + r.foncierBrut + r.foncierNet;

        // Abattement 10% vs frais réels
        r.abattement1 = Math.min(Math.max(r.salaires1 * 0.10, 495), 14171);
        r.abattement2 = Math.min(Math.max(r.salaires2 * 0.10, 495), 14171);
        r.fraisReelsAvantageux1 = r.fraisReels1 > r.abattement1;
        r.fraisReelsAvantageux2 = r.fraisReels2 > r.abattement2;

        // PER analysis
        r.totalPerVerse = r.perDecl1 + r.perDecl2;
        r.plafondPerTotal = r.plafondPer1 + r.plafondPer2 + r.perNonUtilise1 + r.perNonUtilise2;
        r.plafondPerRestant = Math.max(0, r.plafondPerTotal - r.totalPerVerse);

        // Compute TMI from total revenus
        const isCouple = ['marie', 'pacse'].includes(data.situation);
        const revenuImposable = data.rfr > 0 ? data.rfr : r.totalRevenus;
        const quotient = Math.max(0, revenuImposable / data.parts);
        const tranches = [
            { seuil: 11497, taux: 0 },
            { seuil: 29315, taux: 0.11 },
            { seuil: 83823, taux: 0.30 },
            { seuil: 180294, taux: 0.41 },
            { seuil: Infinity, taux: 0.45 }
        ];
        let tmi = 0;
        let prev = 0;
        for (const t of tranches) {
            if (quotient > prev) tmi = t.taux;
            prev = t.seuil;
        }
        r.tmi = tmi;
        r.rfr = data.rfr || revenuImposable;
        r.impotNet = data.impotNet;
        r.isCouple = isCouple;

        // PER savings potential
        if (r.plafondPerRestant > 0) {
            r.economiePer = Math.round(r.plafondPerRestant * r.tmi);
        } else {
            r.economiePer = 0;
        }

        // Recommendations
        r.recommandations = this.generateDeclarationRecommandations(data, r);

        return r;
    }

    generateDeclarationRecommandations(data, r) {
        const recs = [];

        // PER optimization
        if (r.plafondPerRestant > 500 && r.tmi >= 0.11) {
            recs.push({
                priority: r.tmi >= 0.30 ? 'high' : 'medium',
                title: 'Utiliser votre plafond PER disponible',
                text: `Vous disposez de ${this.fmt(r.plafondPerRestant)} de plafond PER non utilisé. Avec un TMI à ${(r.tmi * 100).toFixed(0)}%, un versement de ce montant vous permettrait d'économiser environ ${this.fmt(r.economiePer)} d'impôt. Ce plafond est reportable sur 3 ans.`,
                impact: `Économie potentielle : ${this.fmt(r.economiePer)}`
            });
        }

        // Frais réels vs abattement 10%
        if (r.salaires1 > 0 && !r.fraisReelsAvantageux1 && r.fraisReels1 === 0) {
            recs.push({
                priority: 'low',
                title: 'Vérifier l\'option frais réels (Déclarant 1)',
                text: `L'abattement de 10% appliqué automatiquement est de ${this.fmt(Math.round(r.abattement1))}. Si vos frais professionnels réels (trajet, repas, télétravail, formation...) dépassent ce montant, l'option frais réels serait plus avantageuse.`,
                impact: `Abattement 10% : ${this.fmt(Math.round(r.abattement1))}`
            });
        }
        if (r.fraisReels1 > 0 && !r.fraisReelsAvantageux1) {
            recs.push({
                priority: 'medium',
                title: 'Frais réels désavantageux (Déclarant 1)',
                text: `Vos frais réels déclarés (${this.fmt(r.fraisReels1)}) sont inférieurs à l'abattement de 10% (${this.fmt(Math.round(r.abattement1))}). L'abattement forfaitaire serait plus avantageux : ne remplissez pas la case 1AK.`,
                impact: `Économie : ${this.fmt(Math.round(r.abattement1 - r.fraisReels1))}`
            });
        }

        // Micro-foncier vs réel
        if (r.foncierBrut > 0 && r.foncierBrut <= 15000) {
            const abattement30 = r.foncierBrut * 0.30;
            recs.push({
                priority: 'low',
                title: 'Comparer micro-foncier et régime réel',
                text: `Vous êtes en micro-foncier avec un abattement de 30% (${this.fmt(Math.round(abattement30))}). Si vos charges réelles (intérêts d'emprunt, travaux, assurances, charges copro) dépassent ${this.fmt(Math.round(abattement30))}, le régime réel serait plus favorable. L'option est irrévocable pendant 3 ans.`,
                impact: `Abattement micro : ${this.fmt(Math.round(abattement30))}`
            });
        }
        if (r.foncierBrut > 15000 && r.foncierNet === 0 && r.deficitFoncier === 0) {
            recs.push({
                priority: 'medium',
                title: 'Revenus fonciers > 15 000 € : régime réel obligatoire',
                text: `Avec des revenus fonciers bruts de ${this.fmt(r.foncierBrut)}, vous devez être au régime réel. Vérifiez que toutes vos charges sont bien déduites : intérêts d'emprunt, travaux, assurance PNO, charges de copropriété, frais de gestion.`,
                impact: 'Vérifier les charges déductibles'
            });
        }

        // Dons
        if (r.dons === 0 && r.tmi >= 0.30) {
            recs.push({
                priority: 'low',
                title: 'Pensez aux dons ouvrant droit à réduction',
                text: `Aucun don déclaré. Les dons aux organismes d'intérêt général ouvrent droit à une réduction d'impôt de 66% (dans la limite de 20% du revenu imposable). Les dons aux organismes d'aide aux personnes en difficulté bénéficient d'un taux de 75% (jusqu'à 1 000 €).`,
                impact: 'Réduction jusqu\'à 75%'
            });
        }

        // Emploi à domicile
        if (r.emploiDomicile === 0 && r.totalRevenus > 50000) {
            recs.push({
                priority: 'low',
                title: 'Crédit d\'impôt emploi à domicile',
                text: `Si vous employez une personne à domicile (ménage, jardinage, garde, soutien scolaire, assistance informatique...), vous bénéficiez d'un crédit d'impôt de 50% des sommes versées, jusqu'à 12 000 € par an (+ 1 500 € par enfant ou personne de + 65 ans).`,
                impact: 'Crédit d\'impôt 50%'
            });
        }

        // Garde enfants
        if (r.gardeEnfants === 0 && data.cases['0CF'] > 0) {
            recs.push({
                priority: 'medium',
                title: 'Vérifier les frais de garde d\'enfants',
                text: `Vous avez des personnes à charge. Si vous avez des enfants de moins de 6 ans gardés hors du domicile (crèche, assistante maternelle), n'oubliez pas les cases 7GA/7GB. Le crédit d'impôt est de 50% des dépenses, plafonné à 3 500 € par enfant.`,
                impact: 'Crédit d\'impôt jusqu\'à 1 750 € / enfant'
            });
        }

        // Scolarité
        if (data.cases['0CF'] > 0 && !data.cases['7EA'] && !data.cases['7EC'] && !data.cases['7EF']) {
            recs.push({
                priority: 'low',
                title: 'Réduction pour frais de scolarité',
                text: `N'oubliez pas les réductions pour enfants scolarisés : 61 € par enfant au collège (case 7EA), 153 € au lycée (7EC), et 183 € dans l'enseignement supérieur (7EF). C'est peu mais c'est automatique.`,
                impact: 'Jusqu\'à 183 € / enfant'
            });
        }

        // Plus-values + moins-values
        if (r.plusValues > 0 && r.moinsValues > 0) {
            recs.push({
                priority: 'medium',
                title: 'Compensation plus-values / moins-values',
                text: `Vous avez déclaré ${this.fmt(r.plusValues)} de plus-values et ${this.fmt(r.moinsValues)} de moins-values. Vérifiez que la compensation est bien effectuée. Les moins-values sont reportables pendant 10 ans.`,
                impact: `Moins-values reportables : ${this.fmt(r.moinsValues)}`
            });
        }

        // Flat tax vs barème pour capitaux mobiliers
        if ((r.dividendes + r.interets) > 0 && r.tmi <= 0.11) {
            recs.push({
                priority: 'high',
                title: 'Option barème progressif pour vos revenus financiers',
                text: `Avec un TMI à ${(r.tmi * 100).toFixed(0)}%, l'imposition au barème progressif (case 2OP) serait plus avantageuse que le PFU (flat tax 30%). Vos dividendes bénéficieraient en plus d'un abattement de 40%. Économie potentielle significative.`,
                impact: `TMI ${(r.tmi * 100).toFixed(0)}% vs PFU 12,8%`
            });
        } else if ((r.dividendes + r.interets) > 5000 && r.tmi >= 0.41) {
            recs.push({
                priority: 'low',
                title: 'Vérifier que le PFU est bien appliqué',
                text: `Avec un TMI à ${(r.tmi * 100).toFixed(0)}%, le prélèvement forfaitaire unique (PFU / flat tax à 30%) est normalement plus avantageux que le barème progressif pour vos revenus de capitaux mobiliers.`,
                impact: 'PFU 30% vs barème progressif'
            });
        }

        // Pension alimentaire
        if (r.pensionVersee > 0) {
            recs.push({
                priority: 'low',
                title: 'Pension alimentaire déclarée',
                text: `Vous déduisez ${this.fmt(r.pensionVersee)} de pension alimentaire. Vérifiez que le montant ne dépasse pas le plafond de déduction (6 674 € par enfant majeur pour 2024). La pension doit correspondre à des besoins réels et justifiables.`,
                impact: `Déduction : ${this.fmt(r.pensionVersee)}`
            });
        }

        // General TMI advice
        if (r.tmi >= 0.41) {
            recs.push({
                priority: 'high',
                title: 'TMI élevé : stratégie de défiscalisation recommandée',
                text: `Votre TMI est à ${(r.tmi * 100).toFixed(0)}%. À ce niveau, chaque euro de déduction vous fait économiser ${(r.tmi * 100).toFixed(0)} centimes d'impôt. Maximisez : PER, déficit foncier, emploi à domicile, dons. Consultez un CGP pour une stratégie sur mesure.`,
                impact: `TMI : ${(r.tmi * 100).toFixed(0)}%`
            });
        }

        const priorityOrder = { high: 0, medium: 1, low: 2 };
        recs.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
        return recs;
    }

    renderDeclarationResults(data, r) {
        const container = document.getElementById('declResultsContent');

        container.innerHTML = `
            <p style="color:var(--text-light);margin-bottom:20px;font-size:0.9rem;">Analyse générée le ${new Date().toLocaleDateString('fr-FR')}</p>

            <div class="kpi-grid">
                <div class="kpi-card">
                    <div class="kpi-label">Revenu fiscal de réf.</div>
                    <div class="kpi-value">${this.fmt(r.rfr)}</div>
                    <div class="kpi-detail">${data.parts} part(s)</div>
                </div>
                <div class="kpi-card ${r.tmi >= 0.30 ? 'warning' : ''}">
                    <div class="kpi-label">TMI estimé</div>
                    <div class="kpi-value">${(r.tmi * 100).toFixed(0)}%</div>
                    <div class="kpi-detail">Taux marginal d'imposition</div>
                </div>
                ${r.impotNet > 0 ? `<div class="kpi-card danger">
                    <div class="kpi-label">Impôt net</div>
                    <div class="kpi-value">${this.fmt(r.impotNet)}</div>
                    <div class="kpi-detail">Tel que déclaré</div>
                </div>` : ''}
                ${r.economiePer > 0 ? `<div class="kpi-card accent">
                    <div class="kpi-label">Économie PER possible</div>
                    <div class="kpi-value">${this.fmt(r.economiePer)}</div>
                    <div class="kpi-detail">Sur plafond restant de ${this.fmt(r.plafondPerRestant)}</div>
                </div>` : ''}
            </div>

            <div class="result-card">
                <h3><span class="icon">&#128200;</span> Synthèse des revenus déclarés</h3>
                <table class="fiscal-table">
                    <tbody>
                        ${r.totalSalaires > 0 ? `<tr><td>Traitements et salaires</td><td>${this.fmt(r.totalSalaires)}</td></tr>` : ''}
                        ${r.totalPensions > 0 ? `<tr><td>Pensions et retraites</td><td>${this.fmt(r.totalPensions)}</td></tr>` : ''}
                        ${r.dividendes > 0 ? `<tr><td>Dividendes</td><td>${this.fmt(r.dividendes)}</td></tr>` : ''}
                        ${r.interets > 0 ? `<tr><td>Intérêts et produits de placement</td><td>${this.fmt(r.interets)}</td></tr>` : ''}
                        ${r.plusValues > 0 ? `<tr><td>Plus-values mobilières</td><td>${this.fmt(r.plusValues)}</td></tr>` : ''}
                        ${(r.foncierBrut + r.foncierNet) > 0 ? `<tr><td>Revenus fonciers</td><td>${this.fmt(r.foncierBrut + r.foncierNet)}</td></tr>` : ''}
                        ${r.totalPerVerse > 0 ? `<tr><td>Versements PER déduits</td><td style="color:var(--success)">-${this.fmt(r.totalPerVerse)}</td></tr>` : ''}
                        ${r.pensionVersee > 0 ? `<tr><td>Pension alimentaire déduite</td><td style="color:var(--success)">-${this.fmt(r.pensionVersee)}</td></tr>` : ''}
                        <tr class="total-row"><td>Revenu fiscal de référence</td><td>${this.fmt(r.rfr)}</td></tr>
                    </tbody>
                </table>
            </div>

            ${r.plafondPerRestant > 0 ? `<div class="result-card">
                <h3><span class="icon">&#127793;</span> Analyse PER (Épargne retraite)</h3>
                <table class="fiscal-table">
                    <tbody>
                        <tr><td>Plafond total disponible</td><td>${this.fmt(r.plafondPerTotal)}</td></tr>
                        <tr><td>Versements effectués</td><td>${this.fmt(r.totalPerVerse)}</td></tr>
                        <tr><td>Plafond restant</td><td style="font-weight:700;color:var(--accent)">${this.fmt(r.plafondPerRestant)}</td></tr>
                        <tr><td>Économie fiscale potentielle (TMI ${(r.tmi * 100).toFixed(0)}%)</td><td style="color:var(--success)">${this.fmt(r.economiePer)}</td></tr>
                    </tbody>
                </table>
            </div>` : ''}

            <div class="result-card">
                <h3><span class="icon">&#128161;</span> Recommandations d'optimisation</h3>
                <div class="reco-list">
                    ${r.recommandations.length > 0 ? r.recommandations.map(rec => `
                        <div class="reco-item ${rec.priority}">
                            <div class="reco-priority">${rec.priority === 'high' ? '!' : rec.priority === 'medium' ? '~' : '+'}</div>
                            <div class="reco-content">
                                <h4>${rec.title}</h4>
                                <p>${rec.text}</p>
                                <span class="reco-impact">${rec.impact}</span>
                            </div>
                        </div>
                    `).join('') : '<p style="color:var(--text-light)">Votre déclaration semble bien optimisée. Aucune recommandation majeure.</p>'}
                </div>
            </div>

            <div class="disclaimer">
                <strong>Avertissement</strong>
                Cette analyse est fournie à titre informatif et ne constitue pas un conseil fiscal.
                L'extraction automatique des données peut contenir des erreurs — vérifiez toujours les montants.
                Pour une optimisation complète, consultez un conseiller en gestion de patrimoine ou un expert-comptable.
            </div>
        `;
    }

    // ========================================
    // Utilities
    // ========================================

    fmt(n) {
        return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
    }

    fmtShort(n) {
        if (n >= 1000000) return (n / 1000000).toFixed(1).replace('.', ',') + ' M€';
        if (n >= 1000) return (n / 1000).toFixed(0) + ' k€';
        return this.fmt(n);
    }
}
