// Page Template Renderers for Activbook Catalog
window.pageRenderers = {
  cover: (data) => `
    <div class="h-full flex flex-col justify-center items-center text-center bg-gradient-to-br from-blue-900 via-blue-700 to-green-600 text-white relative overflow-hidden p-8">
      <!-- Background Pattern -->
      <div class="absolute inset-0 opacity-10">
        <div class="absolute top-0 right-0 w-96 h-96 bg-white rounded-full -translate-y-1/2 translate-x-1/2"></div>
        <div class="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full translate-y-1/2 -translate-x-1/2"></div>
      </div>
      
      <!-- Content -->
      <div class="relative z-10">
        <div class="mb-8">
          <h1 class="text-6xl font-bold mb-6 tracking-wide">${data.title}</h1>
          <p class="text-2xl mb-8 font-light">${data.subtitle}</p>
        </div>
        
        <div class="bg-white/10 backdrop-blur-md rounded-xl p-6 mb-8">
          <p class="text-xl mb-3 font-medium">${data.content.tagline}</p>
          <p class="text-lg opacity-90">${data.content.description}</p>
        </div>
        
        <div class="flex flex-col items-center">
          <p class="text-sm uppercase tracking-widest opacity-75 mb-2">Company Profile</p>
          <p class="text-4xl font-bold">${data.content.year}</p>
        </div>
      </div>
    </div>
  `,
  
  toc: (data) => `
    <div class="h-full p-12 bg-gradient-to-br from-gray-50 to-white">
      <h2 class="text-4xl font-bold text-gray-800 mb-8 text-center">${data.title}</h2>
      <div class="grid grid-cols-1 gap-6">
        ${data.sections.map(section => `
          <div class="border-l-4 border-blue-600 pl-4">
            <h3 class="text-xl font-bold text-blue-900 mb-2">${section.category}</h3>
            <div class="text-gray-600 text-sm space-y-1">
              ${section.items.map((item, idx) => `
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
    <div class="h-full p-10 bg-gradient-to-br from-white to-gray-50">
      <h2 class="text-3xl font-bold text-gray-800 mb-4">${data.title}</h2>
      <p class="text-xl text-blue-700 mb-8">${data.subtitle}</p>
      
      <div class="relative">
        <div class="text-6xl text-blue-200 absolute -top-4 -left-2">"</div>
        <div class="pl-8">
          <p class="text-gray-700 leading-relaxed mb-6">${data.content.intro}</p>
          <p class="text-lg font-medium text-blue-800 mb-6">${data.content.message}</p>
          <p class="text-gray-600 leading-relaxed mb-8">${data.content.details}</p>
        </div>
      </div>
      
      <div class="text-right mt-12">
        <p class="font-bold text-lg text-gray-800">${data.content.ceo}</p>
        <p class="text-gray-600">${data.content.position}</p>
      </div>
    </div>
  `,
  
  overview: (data) => `
    <div class="h-full p-10 bg-white">
      <h2 class="text-3xl font-bold text-gray-800 mb-2">${data.title}</h2>
      <p class="text-lg text-blue-700 mb-8">${data.subtitle}</p>
      
      <div class="grid grid-cols-3 gap-4 mb-8">
        ${data.stats.map(stat => `
          <div class="text-center bg-gradient-to-br from-blue-50 to-green-50 rounded-lg p-4">
            <p class="text-3xl font-bold text-blue-800">${stat.value}</p>
            <p class="text-sm text-gray-600 mt-1">${stat.label}</p>
          </div>
        `).join('')}
      </div>
      
      <div class="space-y-4 text-gray-700">
        <p class="leading-relaxed">${data.content.intro}</p>
        <div class="bg-blue-50 rounded-lg p-4">
          <p class="text-sm leading-relaxed">${data.content.business}</p>
        </div>
        <p class="text-sm text-gray-600">${data.content.partnerships}</p>
      </div>
    </div>
  `,
  
  values: (data) => `
    <div class="h-full p-10 bg-gradient-to-br from-white to-blue-50">
      <h2 class="text-3xl font-bold text-gray-800 mb-2">${data.title}</h2>
      <p class="text-lg text-gray-600 mb-8">${data.subtitle}</p>
      
      <div class="space-y-6">
        <div class="bg-blue-600 text-white rounded-lg p-5">
          <h3 class="text-xl font-bold mb-2">${data.content.mission.title}</h3>
          <p class="text-sm leading-relaxed opacity-95">${data.content.mission.text}</p>
        </div>
        
        <div class="bg-green-600 text-white rounded-lg p-5">
          <h3 class="text-xl font-bold mb-2">${data.content.vision.title}</h3>
          <p class="text-sm leading-relaxed opacity-95">${data.content.vision.text}</p>
        </div>
        
        <div class="grid grid-cols-3 gap-3">
          ${data.content.coreValues.map((value, idx) => {
            const colors = ['bg-purple-500', 'bg-orange-500', 'bg-teal-500'];
            return `
              <div class="${colors[idx]} text-white rounded-lg p-4">
                <h4 class="font-bold mb-1">${value.title}</h4>
                <p class="text-xs opacity-90">${value.description}</p>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `,
  
  market: (data) => `
    <div class="h-full p-10 bg-white">
      <h2 class="text-3xl font-bold text-gray-800 mb-2">${data.title}</h2>
      <p class="text-lg text-blue-700 mb-8">${data.subtitle}</p>
      
      <div class="space-y-4">
        ${data.markets.map((market, idx) => {
          const colors = ['from-blue-500 to-blue-600', 'from-green-500 to-green-600', 'from-purple-500 to-purple-600'];
          return `
            <div class="bg-gradient-to-r ${colors[idx]} text-white rounded-lg p-5">
              <div class="flex justify-between items-start mb-2">
                <h3 class="text-xl font-bold">${market.name}</h3>
                <div class="text-right">
                  <p class="text-2xl font-bold">${market.size}</p>
                  <p class="text-sm opacity-90">${market.growth}</p>
                </div>
              </div>
              <p class="text-sm opacity-95">${market.potential}</p>
            </div>
          `;
        }).join('')}
      </div>
      
      <div class="mt-6 bg-yellow-50 border-l-4 border-yellow-400 p-4">
        <p class="text-sm text-gray-700">${data.highlight}</p>
      </div>
    </div>
  `,
  
  'business-model': (data) => `
    <div class="h-full p-10 bg-gradient-to-br from-gray-50 to-white">
      <h2 class="text-3xl font-bold text-gray-800 mb-2">${data.title}</h2>
      <p class="text-lg text-gray-600 mb-8">${data.subtitle}</p>
      
      <div class="grid grid-cols-1 gap-4 mb-6">
        ${data.models.map((model, idx) => {
          const icons = ['fa-hand-holding-heart', 'fa-map-marked-alt', 'fa-shopping-basket'];
          const colors = ['bg-blue-100 text-blue-600', 'bg-green-100 text-green-600', 'bg-purple-100 text-purple-600'];
          return `
            <div class="flex items-start space-x-4">
              <div class="${colors[idx]} w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0">
                <i class="fas ${icons[idx]} text-xl"></i>
              </div>
              <div class="flex-1">
                <h3 class="font-bold text-gray-800 mb-1">${model.name}</h3>
                <p class="text-sm text-blue-600 mb-1">수익원: ${model.revenue}</p>
                <p class="text-xs text-gray-600">${model.description}</p>
              </div>
            </div>
          `;
        }).join('')}
      </div>
      
      <div class="bg-gradient-to-r from-blue-50 to-green-50 rounded-lg p-4">
        <p class="text-sm text-gray-700">
          <i class="fas fa-sync-alt text-blue-600 mr-2"></i>
          플라이휠 효과: ${data.synergy}
        </p>
      </div>
    </div>
  `,
  
  flywheel: (data) => `
    <div class="h-full p-10 bg-white">
      <h2 class="text-3xl font-bold text-gray-800 mb-2">${data.title}</h2>
      <p class="text-lg text-gray-600 mb-8">${data.subtitle}</p>
      
      <div class="relative mb-8">
        <div class="w-64 h-64 mx-auto relative">
          <div class="absolute inset-0 bg-gradient-to-br from-blue-100 to-green-100 rounded-full animate-pulse"></div>
          <div class="absolute inset-4 bg-white rounded-full flex items-center justify-center">
            <div class="text-center">
              <p class="text-lg font-bold text-gray-800">고객 LTV</p>
              <p class="text-2xl font-bold text-blue-600">극대화</p>
            </div>
          </div>
          ${data.cycle.map((step, idx) => {
            const angle = (idx * 360) / data.cycle.length;
            const radius = 110;
            const x = Math.cos((angle - 90) * Math.PI / 180) * radius;
            const y = Math.sin((angle - 90) * Math.PI / 180) * radius;
            return `
              <div class="absolute text-xs bg-blue-600 text-white px-2 py-1 rounded-full whitespace-nowrap"
                   style="left: 50%; top: 50%; transform: translate(${x}px, ${y}px) translate(-50%, -50%);">
                ${step}
              </div>
            `;
          }).join('')}
        </div>
      </div>
      
      <div class="grid grid-cols-3 gap-4">
        ${data.metrics.map(metric => `
          <div class="text-center bg-gradient-to-br from-blue-50 to-green-50 rounded-lg p-3">
            <p class="text-2xl font-bold text-blue-700">${metric.value}</p>
            <p class="text-xs text-gray-600">${metric.label}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `,
  
  service: (data) => `
    <div class="h-full p-10 bg-gradient-to-br from-white to-gray-50">
      <h2 class="text-3xl font-bold text-gray-800 mb-2">${data.title}</h2>
      <p class="text-lg text-blue-700 mb-2">${data.subtitle}</p>
      <p class="text-gray-600 mb-6">${data.description}</p>
      
      ${data.stats ? `
        <div class="grid grid-cols-2 gap-3 mb-6">
          ${data.stats.map(stat => `
            <div class="bg-gradient-to-r from-blue-50 to-green-50 rounded-lg p-3">
              <p class="text-xl font-bold text-blue-800">${stat.value}</p>
              <p class="text-xs text-gray-600">${stat.label}</p>
            </div>
          `).join('')}
        </div>
      ` : ''}
      
      ${data.features ? `
        <div class="space-y-2">
          ${data.features.map(feature => `
            <div class="flex items-start">
              <i class="fas fa-check-circle text-green-500 mt-0.5 mr-2"></i>
              <p class="text-sm text-gray-700">${feature}</p>
            </div>
          `).join('')}
        </div>
      ` : ''}
      
      ${data.advantages ? `
        <div class="space-y-2">
          ${data.advantages.map(adv => `
            <div class="flex items-start">
              <i class="fas fa-arrow-right text-blue-500 mt-0.5 mr-2"></i>
              <p class="text-sm text-gray-700">${adv}</p>
            </div>
          `).join('')}
        </div>
      ` : ''}
      
      ${data.marketSize ? `
        <div class="mt-6 bg-blue-600 text-white rounded-lg p-4">
          <div class="flex justify-between items-center">
            <span class="text-sm">시장 규모</span>
            <span class="text-2xl font-bold">${data.marketSize.korea2024}</span>
          </div>
          <div class="mt-2 flex justify-between items-center">
            <span class="text-xs opacity-90">성장 잠재력</span>
            <span class="text-lg font-bold">${data.marketSize.potential}</span>
          </div>
        </div>
      ` : ''}
    </div>
  `,
  
  performance: (data) => `
    <div class="h-full p-10 bg-white">
      <h2 class="text-3xl font-bold text-gray-800 mb-2">${data.title}</h2>
      <p class="text-lg text-gray-600 mb-8">${data.subtitle}</p>
      
      <div class="grid grid-cols-2 gap-4">
        ${data.kpis.map((kpi, idx) => {
          const colors = ['from-blue-500', 'from-green-500', 'from-purple-500', 'from-orange-500', 'from-red-500'];
          return `
            <div class="bg-gradient-to-br ${colors[idx]} to-transparent bg-opacity-10 rounded-lg p-4">
              <p class="text-xs text-gray-600 mb-1">${kpi.metric}</p>
              <p class="text-2xl font-bold text-gray-800">${kpi.value}</p>
              <p class="text-xs text-gray-500 mt-1">${kpi.description}</p>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `,
  
  revenue: (data) => `
    <div class="h-full p-10 bg-gradient-to-br from-gray-50 to-white">
      <h2 class="text-3xl font-bold text-gray-800 mb-2">${data.title}</h2>
      <p class="text-lg text-gray-600 mb-6">${data.subtitle}</p>
      
      <div class="flex justify-between items-end mb-6 h-32">
        ${data.revenue.map((item, idx) => {
          const heights = [10, 30, 50, 70, 100];
          return `
            <div class="flex flex-col items-center">
              <div class="bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-lg"
                   style="width: 60px; height: ${heights[idx]}%;">
                <p class="text-xs text-white font-bold text-center pt-2">${item.amount}</p>
              </div>
              <p class="text-xs text-gray-600 mt-1">${item.year}</p>
              ${item.status ? `<p class="text-xs text-blue-600">${item.status}</p>` : ''}
            </div>
          `;
        }).join('')}
      </div>
      
      <div class="bg-blue-50 rounded-lg p-4">
        <p class="text-sm font-bold text-gray-800 mb-2">2027년 매출 구성</p>
        <div class="space-y-2">
          ${data.forecast2027.breakdown.map(item => `
            <div class="flex justify-between items-center">
              <span class="text-xs text-gray-600">${item.category}</span>
              <div class="flex items-center">
                <span class="text-sm font-bold text-gray-800 mr-2">${item.amount}</span>
                <span class="text-xs text-blue-600">${item.percentage}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `,
  
  tech: (data) => `
    <div class="h-full p-10 bg-white">
      <h2 class="text-3xl font-bold text-gray-800 mb-2">${data.title}</h2>
      <p class="text-lg text-gray-600 mb-6">${data.subtitle}</p>
      
      <div class="grid grid-cols-2 gap-3 mb-6">
        ${data.technologies.map((tech, idx) => {
          const icons = ['fa-brain', 'fa-database', 'fa-credit-card', 'fa-link'];
          const colors = ['bg-purple-100', 'bg-blue-100', 'bg-green-100', 'bg-orange-100'];
          return `
            <div class="${colors[idx]} rounded-lg p-3">
              <div class="flex items-center mb-2">
                <i class="fas ${icons[idx]} text-lg mr-2"></i>
                <h4 class="font-bold text-sm">${tech.name}</h4>
              </div>
              <p class="text-xs text-gray-600">${tech.description}</p>
            </div>
          `;
        }).join('')}
      </div>
      
      <div class="bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-lg p-4">
        <p class="font-bold mb-2">2025-2027 로드맵</p>
        <ul class="text-xs space-y-1">
          ${data.roadmap.map(item => `
            <li class="flex items-start">
              <i class="fas fa-chevron-right mr-1 mt-0.5"></i>
              <span>${item}</span>
            </li>
          `).join('')}
        </ul>
      </div>
    </div>
  `,
  
  partnership: (data) => `
    <div class="h-full p-10 bg-gradient-to-br from-white to-blue-50">
      <h2 class="text-3xl font-bold text-gray-800 mb-2">${data.title}</h2>
      <p class="text-lg text-gray-600 mb-8">${data.subtitle}</p>
      
      <div class="grid grid-cols-2 gap-3 mb-6">
        ${data.partners.map((partner, idx) => {
          const colors = ['from-green-500', 'from-blue-500', 'from-purple-500', 'from-orange-500', 'from-teal-500', 'from-red-500'];
          return `
            <div class="bg-gradient-to-r ${colors[idx]} to-transparent bg-opacity-20 rounded-lg p-3">
              <h4 class="font-bold text-gray-800 mb-1">${partner.name}</h4>
              <p class="text-xs text-gray-600">${partner.description}</p>
            </div>
          `;
        }).join('')}
      </div>
      
      <div class="bg-blue-600 text-white rounded-lg p-4">
        <p class="text-sm">${data.advantage}</p>
      </div>
    </div>
  `,
  
  team: (data) => `
    <div class="h-full p-10 bg-white">
      <h2 class="text-3xl font-bold text-gray-800 mb-2">${data.title}</h2>
      <p class="text-lg text-gray-600 mb-6">${data.subtitle}</p>
      
      <div class="grid grid-cols-2 gap-3 mb-6">
        ${data.executives.slice(0, 4).map(exec => `
          <div class="bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-lg p-3">
            <h4 class="font-bold text-gray-800">${exec.name}</h4>
            <p class="text-xs text-blue-600 mb-1">${exec.position}</p>
            <p class="text-xs text-gray-600">${exec.background}</p>
          </div>
        `).join('')}
      </div>
      
      <div class="grid grid-cols-3 gap-2">
        ${data.expertise.map(exp => `
          <div class="bg-blue-50 rounded-lg p-2">
            <p class="text-xs font-bold text-gray-800 mb-1">${exp.category}</p>
            <ul class="text-xs text-gray-600 space-y-0.5">
              ${exp.items.slice(0, 3).map(item => `<li>• ${item}</li>`).join('')}
            </ul>
          </div>
        `).join('')}
      </div>
    </div>
  `,
  
  investment: (data) => `
    <div class="h-full p-10 bg-gradient-to-br from-gray-50 to-white">
      <h2 class="text-3xl font-bold text-gray-800 mb-2">${data.title}</h2>
      <p class="text-lg text-gray-600 mb-6">${data.subtitle}</p>
      
      <div class="space-y-3 mb-6">
        ${data.investmentPoints.map((point, idx) => `
          <div class="border-l-4 border-blue-600 pl-4">
            <h4 class="font-bold text-gray-800 text-sm mb-1">${point.title}</h4>
            <p class="text-xs text-gray-600">${point.description}</p>
          </div>
        `).join('')}
      </div>
      
      <div class="bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-lg p-4">
        <p class="font-bold mb-3">미래 로드맵</p>
        ${data.roadmap.map(item => `
          <div class="flex items-start mb-2">
            <span class="text-sm font-bold mr-2">${item.year}</span>
            <p class="text-xs">${item.plan}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `,
  
  contact: (data) => `
    <div class="h-full flex flex-col justify-center items-center bg-gradient-to-br from-blue-900 via-blue-700 to-green-600 text-white p-10">
      <h2 class="text-4xl font-bold mb-2">${data.title}</h2>
      <p class="text-xl mb-8 opacity-90">${data.subtitle}</p>
      
      <div class="bg-white/10 backdrop-blur-md rounded-xl p-8 max-w-md w-full">
        <div class="space-y-4">
          <div class="flex items-center">
            <i class="fas fa-map-marker-alt w-8"></i>
            <p class="text-sm">${data.info.address}</p>
          </div>
          <div class="flex items-center">
            <i class="fas fa-phone w-8"></i>
            <p class="text-sm">${data.info.phone}</p>
          </div>
          <div class="flex items-center">
            <i class="fas fa-envelope w-8"></i>
            <p class="text-sm">${data.info.email}</p>
          </div>
          <div class="flex items-center">
            <i class="fas fa-globe w-8"></i>
            <p class="text-sm">${data.info.website}</p>
          </div>
        </div>
        
        <div class="mt-6 pt-6 border-t border-white/20">
          <p class="font-bold mb-2">${data.info.ceo.name}</p>
          <p class="text-sm opacity-90">${data.info.ceo.mobile}</p>
          <p class="text-sm opacity-90">${data.info.ceo.email}</p>
        </div>
      </div>
    </div>
  `
};