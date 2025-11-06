import React, { useState } from 'react';
import ValidParentheses from './ValidParentheses';
import TwoSum from './TwoSum';
import MergeTwoSortedLists from './MergeTwoSortedLists';
import MaximumSubarray from './MaximumSubarray';

function Visualizer() {
  const [selectedVisualizer, setSelectedVisualizer] = useState('valid-parentheses');

  const visualizers = [
    { id: 'valid-parentheses', name: 'Valid Parentheses', component: ValidParentheses },
    { id: 'two-sum', name: 'Two Sum', component: TwoSum },
    { id: 'merge-two-sorted-lists', name: 'Merge Two Sorted Lists', component: MergeTwoSortedLists },
    { id: 'maximum-subarray', name: 'Maximum Subarray', component: MaximumSubarray },
  ];

  const SelectedComponent = visualizers.find(v => v.id === selectedVisualizer)?.component || ValidParentheses;

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ 
          fontSize: '40px', 
          fontWeight: '700',
          background: 'linear-gradient(135deg, #9B8AFB 0%, #4C1D95 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          marginBottom: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px'
        }}>
          <span>📊</span> Algorithm Visualizers
        </h1>
        <p style={{ fontSize: '18px', color: '#6B7280' }}>
          Watch algorithms come to life with interactive step-by-step visualizations
        </p>
      </div>

      <div style={{ 
        display: 'flex', 
        flexWrap: 'wrap', 
        gap: '12px',
        marginBottom: '32px',
        justifyContent: 'center'
      }}>
        {visualizers.map((visualizer) => (
          <button
            key={visualizer.id}
            onClick={() => setSelectedVisualizer(visualizer.id)}
            style={{
              padding: '12px 24px',
              borderRadius: '16px',
              fontWeight: '600',
              fontSize: '14px',
              border: selectedVisualizer === visualizer.id ? '2px solid #9B8AFB' : '2px solid #E5E7EB',
              background: selectedVisualizer === visualizer.id 
                ? 'linear-gradient(135deg, #9B8AFB 0%, #4C1D95 100%)' 
                : 'white',
              color: selectedVisualizer === visualizer.id ? 'white' : '#374151',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: selectedVisualizer === visualizer.id 
                ? '0 4px 16px rgba(155, 138, 251, 0.3)' 
                : '0 2px 8px rgba(0, 0, 0, 0.05)'
            }}
            onMouseEnter={(e) => {
              if (selectedVisualizer !== visualizer.id) {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.borderColor = '#9B8AFB';
                e.target.style.boxShadow = '0 4px 12px rgba(155, 138, 251, 0.2)';
              }
            }}
            onMouseLeave={(e) => {
              if (selectedVisualizer !== visualizer.id) {
                e.target.style.transform = 'translateY(0)';
                e.target.style.borderColor = '#E5E7EB';
                e.target.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.05)';
              }
            }}
          >
            {visualizer.name}
          </button>
        ))}
      </div>

      <div style={{
        background: 'white',
        borderRadius: '20px',
        border: '2px solid #E5E7EB',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(155, 138, 251, 0.15)',
        transition: 'all 0.3s ease'
      }}>
        <SelectedComponent navigate={setSelectedVisualizer} />
      </div>
    </div>
  );
}

export default Visualizer;
