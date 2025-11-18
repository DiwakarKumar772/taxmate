from flask import Flask, render_template, request, jsonify, session
from tax_calculator import TaxCalculator
import json
from datetime import datetime

app = Flask(__name__)
app.secret_key = 'your-secret-key-here'

class TaxMate:
    def __init__(self):
        self.calculator = TaxCalculator()
        self.user_data = {}

    def get_tax_recommendations(self, user_data):
        recommendations = []
        
        # Tax-saving recommendations based on user data
        if user_data.get('income', 0) > 500000:
            recommendations.append({
                'type': 'investment',
                'title': 'Section 80C Investments',
                'description': 'Consider investing in ELSS, PPF, or NSC to save up to ₹1.5L under 80C',
                'potential_savings': 45000,
                'priority': 'high'
            })
        
        if user_data.get('medical_insurance', 0) == 0:
            recommendations.append({
                'type': 'insurance',
                'title': 'Health Insurance',
                'description': 'Get health insurance for tax benefits under Section 80D (up to ₹25,000)',
                'potential_savings': 7500,
                'priority': 'medium'
            })
        
        if user_data.get('home_loan', 0) > 0:
            recommendations.append({
                'type': 'home_loan',
                'title': 'Home Loan Benefits',
                'description': 'Claim deduction on home loan interest under Section 24 (up to ₹2L)',
                'potential_savings': 60000,
                'priority': 'high'
            })
        
        return recommendations

tax_mate = TaxMate()

@app.route('/')
def dashboard():
    user_data = session.get('user_data', {})
    return render_template('dashboard.html', user_data=user_data)

@app.route('/calculate-tax', methods=['POST'])
def calculate_tax():
    try:
        data = request.json
        
        # Calculate tax
        tax_details = tax_mate.calculator.calculate_tax(
            income=data['income'],
            age=data.get('age', 30),
            deductions=data.get('deductions', 0),
            regime=data.get('regime', 'new')
        )
        
        # Get recommendations
        recommendations = tax_mate.get_tax_recommendations(data)
        
        # Store user data in session
        session['user_data'] = {
            **data,
            'tax_details': tax_details,
            'last_calculated': datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }
        
        return jsonify({
            'success': True,
            'tax_details': tax_details,
            'recommendations': recommendations
        })
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/tax-insights')
def tax_insights():
    user_data = session.get('user_data', {})
    return render_template('tax_insights.html', user_data=user_data)

@app.route('/save-plan', methods=['POST'])
def save_tax_plan():
    try:
        data = request.json
        # In a real application, you would save this to a database
        session['saved_plan'] = data
        return jsonify({'success': True, 'message': 'Tax plan saved successfully'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

if __name__ == '__main__':
    app.run(debug=True)