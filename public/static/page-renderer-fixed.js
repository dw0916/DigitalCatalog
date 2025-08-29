// Fixed Page Renderer for Activbook Catalog
(function() {
  'use strict';
  
  // Define page renderers
  window.pageRenderers = {
    cover: (data) => `
      <div class="h-full flex flex-col justify-center items-center text-center bg-gradient-to-br from-blue-900 via-blue-700 to-green-600 text-white relative overflow-hidden p-8">
        <div class="absolute inset-0 opacity-10">
          <div class="absolute top-0 right-0 w-96 h-96 bg-white rounded-full -translate-y-1/2 translate-x-1/2"></div>
          <div class="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full translate-y-1/2 -translate-x-1/2"></div>
        </div>
        <div class="relative z-10">
          <div class="mb-8">
            <h1 class="text-5xl font-bold mb-6 tracking-wide">${data.title || '액티부키'}</h1>
            <p class="text-xl mb-8 font-light">${data.subtitle || '디지털 상생 플랫폼'}</p>
          </div>
          <div class="bg-white/10 backdrop-blur-md rounded-xl p-6 mb-8">
            <p class="text-lg mb-3 font-medium">${data.content?.tagline || ''}</p>
            <p class="text-base opacity-90">${data.content?.description || ''}</p>
          </div>
          <div class="flex flex-col items-center">
            <p class="text-sm uppercase tracking-widest opacity-75 mb-2">Company Profile</p>
            <p class="text-3xl font-bold">${data.content?.year || '2025'}</p>
          </div>
        </div>
      </div>
    `,
    
    toc: (data) => `
      <div class="h-full p-10 bg-gradient-to-br from-gray-50 to-white">
        <h2 class="text-3xl font-bold text-gray-800 mb-8 text-center">${data.title || '목차'}</h2>
        <div class="grid grid-cols-1 gap-4">
          ${(data.sections || []).map(section => `
            <div class="border-l-4 border-blue-600 pl-4">
              <h3 class="text-lg font-bold text-blue-900 mb-2">${section.category}</h3>
              <div class="text-gray-600 text-sm space-y-1">
                ${(section.items || []).map((item, idx) => `
                  <p class="flex items-center">
                    <span class="text-blue-500 mr-2">${String(idx + 1).padStart(2, '0')}</span>
                    ${item}
                  </p>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `,
    
    ceo: (data) => `
      <div class="h-full p-8 bg-gradient-to-br from-white to-gray-50">
        <h2 class="text-2xl font-bold text-gray-800 mb-3">${data.title || 'CEO 메시지'}</h2>
        <p class="text-lg text-blue-700 mb-6">${data.subtitle || ''}</p>
        <div class="relative">
          <div class="text-5xl text-blue-200 absolute -top-3 -left-2">"</div>
          <div class="pl-6">
            <p class="text-gray-700 leading-relaxed mb-4 text-sm">${data.content?.intro || ''}</p>
            <p class="text-base font-medium text-blue-800 mb-4">${data.content?.message || ''}</p>
            <p class="text-gray-600 leading-relaxed mb-6 text-sm">${data.content?.details || ''}</p>
          </div>
        </div>
        <div class="text-right mt-8">
          <p class="font-bold text-base text-gray-800">${data.content?.ceo || '이동원'}</p>
          <p class="text-gray-600 text-sm">${data.content?.position || '대표이사'}</p>
        </div>
      </div>
    `,
    
    overview: (data) => `
      <div class="h-full p-8 bg-white">
        <h2 class="text-2xl font-bold text-gray-800 mb-2">${data.title || '회사 개요'}</h2>
        <p class="text-base text-blue-700 mb-6">${data.subtitle || ''}</p>
        <div class="grid grid-cols-3 gap-3 mb-6">
          ${(data.stats || []).map(stat => `
            <div class="text-center bg-gradient-to-br from-blue-50 to-green-50 rounded-lg p-3">
              <p class="text-2xl font-bold text-blue-800">${stat.value}</p>
              <p class="text-xs text-gray-600 mt-1">${stat.label}</p>
            </div>
          `).join('')}
        </div>
        <div class="space-y-3 text-gray-700">
          <p class="text-sm leading-relaxed">${data.content?.intro || ''}</p>
          <div class="bg-blue-50 rounded-lg p-3">
            <p class="text-xs leading-relaxed">${data.content?.business || ''}</p>
          </div>
        </div>
      </div>
    `,
    
    values: (data) => `
      <div class="h-full p-8 bg-gradient-to-br from-white to-blue-50">
        <h2 class="text-2xl font-bold text-gray-800 mb-2">${data.title || '미션·비전'}</h2>
        <p class="text-base text-gray-600 mb-6">${data.subtitle || ''}</p>
        <div class="space-y-4">
          ${data.content?.mission ? `
            <div class="bg-blue-600 text-white rounded-lg p-4">
              <h3 class="text-base font-bold mb-2">${data.content.mission.title}</h3>
              <p class="text-xs leading-relaxed opacity-95">${data.content.mission.text}</p>
            </div>
          ` : ''}
          ${data.content?.vision ? `
            <div class="bg-green-600 text-white rounded-lg p-4">
              <h3 class="text-base font-bold mb-2">${data.content.vision.title}</h3>
              <p class="text-xs leading-relaxed opacity-95">${data.content.vision.text}</p>
            </div>
          ` : ''}
        </div>
      </div>
    `,
    
    market: (data) => `
      <div class="h-full p-8 bg-white">
        <h2 class="text-2xl font-bold text-gray-800 mb-2">${data.title || '시장 기회'}</h2>
        <p class="text-base text-blue-700 mb-6">${data.subtitle || ''}</p>
        <div class="space-y-3">
          ${(data.markets || []).map((market, idx) => {
            const colors = ['from-blue-500 to-blue-600', 'from-green-500 to-green-600', 'from-purple-500 to-purple-600'];
            return `
              <div class="bg-gradient-to-r ${colors[idx]} text-white rounded-lg p-4">
                <div class="flex justify-between items-start mb-1">
                  <h3 class="text-base font-bold">${market.name}</h3>
                  <div class="text-right">
                    <p class="text-lg font-bold">${market.size}</p>
                    <p class="text-xs opacity-90">${market.growth}</p>
                  </div>
                </div>
                <p class="text-xs opacity-95">${market.potential}</p>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `,
    
    'business-model': (data) => `
      <div class="h-full p-8 bg-gradient-to-br from-gray-50 to-white">
        <h2 class="text-2xl font-bold text-gray-800 mb-2">${data.title || '비즈니스 모델'}</h2>
        <p class="text-base text-gray-600 mb-6">${data.subtitle || ''}</p>
        <div class="grid grid-cols-1 gap-3 mb-4">
          ${(data.models || []).map((model, idx) => {
            const icons = ['fa-hand-holding-heart', 'fa-map-marked-alt', 'fa-shopping-basket'];
            const colors = ['bg-blue-100 text-blue-600', 'bg-green-100 text-green-600', 'bg-purple-100 text-purple-600'];
            return `
              <div class="flex items-start space-x-3">
                <div class="${colors[idx]} w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <i class="fas ${icons[idx]} text-sm"></i>
                </div>
                <div class="flex-1">
                  <h3 class="font-bold text-gray-800 text-sm">${model.name}</h3>
                  <p class="text-xs text-blue-600">${model.revenue}</p>
                  <p class="text-xs text-gray-600">${model.description}</p>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `,
    
    flywheel: (data) => `
      <div class="h-full p-8 bg-white">
        <h2 class="text-2xl font-bold text-gray-800 mb-2">${data.title || '플라이휠'}</h2>
        <p class="text-base text-gray-600 mb-6">${data.subtitle || ''}</p>
        <div class="relative mb-6">
          <div class="w-48 h-48 mx-auto relative">
            <div class="absolute inset-0 bg-gradient-to-br from-blue-100 to-green-100 rounded-full"></div>
            <div class="absolute inset-4 bg-white rounded-full flex items-center justify-center">
              <div class="text-center">
                <p class="text-sm font-bold text-gray-800">고객 LTV</p>
                <p class="text-lg font-bold text-blue-600">극대화</p>
              </div>
            </div>
          </div>
        </div>
        <div class="grid grid-cols-3 gap-3">
          ${(data.metrics || []).map(metric => `
            <div class="text-center bg-gradient-to-br from-blue-50 to-green-50 rounded-lg p-2">
              <p class="text-lg font-bold text-blue-700">${metric.value}</p>
              <p class="text-xs text-gray-600">${metric.label}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `,
    
    service: (data) => `
      <div class="h-full p-8 bg-gradient-to-br from-white to-gray-50">
        <h2 class="text-2xl font-bold text-gray-800 mb-2">${data.title || '서비스'}</h2>
        <p class="text-base text-blue-700 mb-1">${data.subtitle || ''}</p>
        <p class="text-gray-600 text-sm mb-4">${data.description || ''}</p>
        ${data.stats ? `
          <div class="grid grid-cols-2 gap-2 mb-4">
            ${data.stats.map(stat => `
              <div class="bg-gradient-to-r from-blue-50 to-green-50 rounded-lg p-2">
                <p class="text-base font-bold text-blue-800">${stat.value}</p>
                <p class="text-xs text-gray-600">${stat.label}</p>
              </div>
            `).join('')}
          </div>
        ` : ''}
        ${data.features ? `
          <div class="space-y-1">
            ${data.features.map(feature => `
              <div class="flex items-start">
                <i class="fas fa-check-circle text-green-500 mt-0.5 mr-2 text-xs"></i>
                <p class="text-xs text-gray-700">${feature}</p>
              </div>
            `).join('')}
          </div>
        ` : ''}
        ${data.advantages ? `
          <div class="space-y-1">
            ${data.advantages.map(adv => `
              <div class="flex items-start">
                <i class="fas fa-arrow-right text-blue-500 mt-0.5 mr-2 text-xs"></i>
                <p class="text-xs text-gray-700">${adv}</p>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `,
    
    performance: (data) => `
      <div class="h-full p-8 bg-white">
        <h2 class="text-2xl font-bold text-gray-800 mb-2">${data.title || '성과'}</h2>
        <p class="text-base text-gray-600 mb-6">${data.subtitle || ''}</p>
        <div class="grid grid-cols-2 gap-3">
          ${(data.kpis || []).map((kpi, idx) => {
            const colors = ['from-blue-500', 'from-green-500', 'from-purple-500', 'from-orange-500', 'from-red-500'];
            return `
              <div class="bg-gradient-to-br ${colors[idx]} to-transparent bg-opacity-10 rounded-lg p-3">
                <p class="text-xs text-gray-600 mb-1">${kpi.metric}</p>
                <p class="text-lg font-bold text-gray-800">${kpi.value}</p>
                <p class="text-xs text-gray-500 mt-1">${kpi.description}</p>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `,
    
    revenue: (data) => `
      <div class="h-full p-8 bg-gradient-to-br from-gray-50 to-white">
        <h2 class="text-2xl font-bold text-gray-800 mb-2">${data.title || '매출'}</h2>
        <p class="text-base text-gray-600 mb-4">${data.subtitle || ''}</p>
        <div class="mb-4">
          <div class="grid grid-cols-5 gap-1 text-center">
            ${(data.revenue || []).map(item => `
              <div>
                <div class="bg-gradient-to-t from-blue-600 to-blue-400 text-white rounded p-1">
                  <p class="text-xs font-bold">${item.amount}</p>
                </div>
                <p class="text-xs text-gray-600 mt-1">${item.year}</p>
              </div>
            `).join('')}
          </div>
        </div>
        ${data.forecast2027 ? `
          <div class="bg-blue-50 rounded-lg p-3">
            <p class="text-xs font-bold text-gray-800 mb-2">2027년 매출 구성</p>
            <div class="space-y-1">
              ${data.forecast2027.breakdown.map(item => `
                <div class="flex justify-between items-center">
                  <span class="text-xs text-gray-600">${item.category}</span>
                  <span class="text-xs font-bold text-gray-800">${item.amount}</span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `,
    
    tech: (data) => `
      <div class="h-full p-8 bg-white">
        <h2 class="text-2xl font-bold text-gray-800 mb-2">${data.title || '기술'}</h2>
        <p class="text-base text-gray-600 mb-4">${data.subtitle || ''}</p>
        <div class="grid grid-cols-2 gap-2 mb-4">
          ${(data.technologies || []).map((tech, idx) => {
            const icons = ['fa-brain', 'fa-database', 'fa-credit-card', 'fa-link'];
            return `
              <div class="bg-gray-50 rounded-lg p-2">
                <div class="flex items-center mb-1">
                  <i class="fas ${icons[idx]} text-xs mr-2"></i>
                  <h4 class="font-bold text-xs">${tech.name}</h4>
                </div>
                <p class="text-xs text-gray-600">${tech.description}</p>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `,
    
    partnership: (data) => `
      <div class="h-full p-8 bg-gradient-to-br from-white to-blue-50">
        <h2 class="text-2xl font-bold text-gray-800 mb-2">${data.title || '파트너십'}</h2>
        <p class="text-base text-gray-600 mb-6">${data.subtitle || ''}</p>
        <div class="grid grid-cols-2 gap-2 mb-4">
          ${(data.partners || []).map(partner => `
            <div class="bg-white rounded-lg p-2 border border-gray-200">
              <h4 class="font-bold text-gray-800 text-xs">${partner.name}</h4>
              <p class="text-xs text-gray-600">${partner.description}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `,
    
    team: (data) => `
      <div class="h-full p-8 bg-white">
        <h2 class="text-2xl font-bold text-gray-800 mb-2">${data.title || '팀'}</h2>
        <p class="text-base text-gray-600 mb-4">${data.subtitle || ''}</p>
        <div class="grid grid-cols-2 gap-2">
          ${(data.executives || []).slice(0, 4).map(exec => `
            <div class="bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-lg p-2">
              <h4 class="font-bold text-gray-800 text-sm">${exec.name}</h4>
              <p class="text-xs text-blue-600">${exec.position}</p>
              <p class="text-xs text-gray-600">${exec.background}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `,
    
    investment: (data) => `
      <div class="h-full p-8 bg-gradient-to-br from-gray-50 to-white">
        <h2 class="text-2xl font-bold text-gray-800 mb-2">${data.title || '투자'}</h2>
        <p class="text-base text-gray-600 mb-4">${data.subtitle || ''}</p>
        <div class="space-y-2 mb-4">
          ${(data.investmentPoints || []).map(point => `
            <div class="border-l-4 border-blue-600 pl-3">
              <h4 class="font-bold text-gray-800 text-xs mb-1">${point.title}</h4>
              <p class="text-xs text-gray-600">${point.description}</p>
            </div>
          `).join('')}
        </div>
        ${data.roadmap ? `
          <div class="bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-lg p-3">
            <p class="font-bold text-sm mb-2">미래 로드맵</p>
            ${data.roadmap.map(item => `
              <div class="flex items-start mb-1">
                <span class="text-xs font-bold mr-2">${item.year}</span>
                <p class="text-xs">${item.plan}</p>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `,
    
    contact: (data) => `
      <div class="h-full flex flex-col justify-center items-center bg-gradient-to-br from-blue-900 via-blue-700 to-green-600 text-white p-8">
        <h2 class="text-3xl font-bold mb-2">${data.title || '연락처'}</h2>
        <p class="text-lg mb-6 opacity-90">${data.subtitle || ''}</p>
        <div class="bg-white/10 backdrop-blur-md rounded-xl p-6 max-w-md w-full">
          <div class="space-y-3">
            ${data.info ? `
              <div class="flex items-center">
                <i class="fas fa-map-marker-alt w-6"></i>
                <p class="text-sm">${data.info.address || ''}</p>
              </div>
              <div class="flex items-center">
                <i class="fas fa-phone w-6"></i>
                <p class="text-sm">${data.info.phone || ''}</p>
              </div>
              <div class="flex items-center">
                <i class="fas fa-envelope w-6"></i>
                <p class="text-sm">${data.info.email || ''}</p>
              </div>
              <div class="flex items-center">
                <i class="fas fa-globe w-6"></i>
                <p class="text-sm">${data.info.website || ''}</p>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `
  };
  
  console.log('✅ Page renderers fixed and loaded');
})();