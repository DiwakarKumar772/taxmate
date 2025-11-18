class TaxCalculator:
    def __init__(self):
        self.tax_slabs_old = [
            (250000, 0),
            (500000, 0.05),
            (1000000, 0.20),
            (float('inf'), 0.30)
        ]
        
        self.tax_slabs_new = [
            (300000, 0),
            (600000, 0.05),
            (900000, 0.10),
            (1200000, 0.15),
            (1500000, 0.20),
            (float('inf'), 0.30)
        ]
    
    def calculate_tax(self, income, age=30, deductions=0, regime='new'):
        """
        Calculate income tax based on Indian tax rules
        """
        if regime == 'old':
            taxable_income = max(0, income - min(deductions, 150000) - 50000)  # Standard deduction
            slabs = self.tax_slabs_old
        else:
            taxable_income = income
            slabs = self.tax_slabs_new
        
        # Apply rebate for income up to 7L under new regime
        if regime == 'new' and taxable_income <= 700000:
            return {
                'total_tax': 0,
                'effective_tax_rate': 0,
                'regime': regime,
                'taxable_income': taxable_income
            }
        
        tax = 0
        previous_slab = 0
        
        for slab, rate in slabs:
            if taxable_income > previous_slab:
                current_slab_income = min(taxable_income, slab) - previous_slab
                tax += current_slab_income * rate
                previous_slab = slab
        
        # Health and education cess
        tax += tax * 0.04
        
        # Senior citizen benefits
        if age >= 60 and regime == 'old':
            tax = max(0, tax - 5000)
        elif age >= 80 and regime == 'old':
            tax = max(0, tax - 10000)
        
        return {
            'total_tax': round(tax, 2),
            'effective_tax_rate': round((tax / income) * 100, 2) if income > 0 else 0,
            'regime': regime,
            'taxable_income': taxable_income,
            'take_home': income - tax
        }
    
    def compare_regimes(self, income, age=30, deductions=0):
        old_regime = self.calculate_tax(income, age, deductions, 'old')
        new_regime = self.calculate_tax(income, age, deductions, 'new')
        
        return {
            'old_regime': old_regime,
            'new_regime': new_regime,
            'better_regime': 'old' if old_regime['total_tax'] < new_regime['total_tax'] else 'new',
            'savings': abs(old_regime['total_tax'] - new_regime['total_tax'])
        }