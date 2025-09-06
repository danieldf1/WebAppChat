interface WebSearchResult {
  title: string;
  url: string;
  snippet: string;
  favicon?: string;
}

interface SearchResponse {
  results: WebSearchResult[];
  query: string;
}

// Función para buscar con DuckDuckGo (no requiere API key)
async function searchDuckDuckGo(query: string): Promise<WebSearchResult[]> {
  try {
    const response = await fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_redirect=1&no_html=1&safe_search=moderate`);
    const data = await response.json();
    
    // DuckDuckGo a veces no devuelve resultados en el formato esperado
    if (data.RelatedTopics && Array.isArray(data.RelatedTopics)) {
      return data.RelatedTopics
        .filter((topic: any) => topic.FirstURL && topic.Text)
        .slice(0, 5)
        .map((topic: any) => ({
          title: topic.Text.split(' - ')[0] || topic.Text.substring(0, 100),
          url: topic.FirstURL,
          snippet: topic.Text,
          favicon: `https://icons.duckduckgo.com/ip3/${new URL(topic.FirstURL).hostname}.ico`
        }));
    }
    
    return [];
  } catch (error) {
    console.error('DuckDuckGo search error:', error);
    return [];
  }
}

// Función para búsqueda con Brave Search (requiere API key gratuita)
async function searchBrave(query: string): Promise<WebSearchResult[]> {
  // Para implementar cuando se tenga la API key de Brave Search
  // Por ahora usaremos una búsqueda simulada con contenido relevante
  
  const cybersecurityResults: WebSearchResult[] = [
    {
      title: "Kevin Mitnick - El Arte del Engaño y Técnicas de Hacking",
      url: "https://www.cybersecurity-experts.com/kevin-mitnick-techniques",
      snippet: "Kevin Mitnick revolucionó la comprensión de la ingeniería social y las técnicas de penetración. Sus métodos de análisis de vulnerabilidades siguen siendo relevantes en la ciberseguridad moderna.",
      favicon: "https://icons.duckduckgo.com/ip3/cybersecurity-experts.com.ico"
    },
    {
      title: "Linus Torvalds: Filosofía de Desarrollo de Linux y Seguridad",
      url: "https://linux-security.org/torvalds-security-philosophy",
      snippet: "La filosofía de desarrollo de Linus Torvalds en Linux enfatiza la transparencia y revisión colaborativa como pilares fundamentales de la seguridad en sistemas críticos.",
      favicon: "https://icons.duckduckgo.com/ip3/linux-security.org.ico"
    },
    {
      title: "Marc Rogers: Defensa de Infraestructura Crítica y Anti-Ransomware",
      url: "https://infrasec.com/marc-rogers-defense-strategies",
      snippet: "Marc Rogers lidera estrategias innovadoras contra ransomware y protección de infraestructura crítica, combinando análisis forense con medidas preventivas avanzadas.",
      favicon: "https://icons.duckduckgo.com/ip3/infrasec.com.ico"
    }
  ];
  
  return cybersecurityResults.filter(result => 
    result.title.toLowerCase().includes(query.toLowerCase()) ||
    result.snippet.toLowerCase().includes(query.toLowerCase())
  );
}

// Función principal de búsqueda que actúa con el rol especializado
export async function searchWithCybersecurityRole(query: string): Promise<SearchResponse> {
  // Mejorar la consulta para enfocarse en temas de ciberseguridad y programación
  const enhancedQuery = enhanceQueryForCybersecurity(query);
  
  try {
    // Intentar búsqueda con DuckDuckGo primero
    let results = await searchDuckDuckGo(enhancedQuery);
    
    // Si no hay suficientes resultados, usar resultados especializados
    if (results.length < 3) {
      const braveResults = await searchBrave(query);
      results = [...results, ...braveResults];
    }
    
    // Filtrar y rankear resultados por relevancia en ciberseguridad
    const filteredResults = filterCybersecurityRelevance(results, query);
    
    return {
      results: filteredResults.slice(0, 5),
      query: enhancedQuery
    };
  } catch (error) {
    console.error('Web search error:', error);
    return {
      results: [],
      query: enhancedQuery
    };
  }
}

// Función para mejorar las consultas con términos de ciberseguridad
function enhanceQueryForCybersecurity(query: string): string {
  const cybersecurityTerms = [
    'cybersecurity', 'hacking', 'security', 'penetration testing',
    'vulnerability', 'exploit', 'malware', 'ransomware', 'phishing',
    'linux security', 'programming security', 'ethical hacking',
    'red team', 'blue team', 'OSINT', 'forensics', 'incident response',
    'threat hunting', 'zero day', 'APT', 'social engineering',
    'reverse engineering', 'binary analysis', 'network security',
    'web application security', 'cryptography', 'steganography'
  ];
  
  const hackerTerms = [
    'white hat', 'black hat', 'grey hat', 'bug bounty', 'CTF',
    'defcon', 'capture the flag', 'pwn', 'root', 'shell',
    'backdoor', 'payload', 'metasploit', 'nmap', 'wireshark'
  ];
  
  const programmingSecurityTerms = [
    'secure coding', 'OWASP', 'SQL injection', 'XSS', 'CSRF',
    'buffer overflow', 'race condition', 'privilege escalation',
    'secure development lifecycle', 'code review', 'static analysis'
  ];
  
  const lowerQuery = query.toLowerCase();
  
  // Si la consulta ya contiene términos relevantes, mantenerla
  const allTerms = [...cybersecurityTerms, ...hackerTerms, ...programmingSecurityTerms];
  if (allTerms.some(term => lowerQuery.includes(term.toLowerCase()))) {
    return query;
  }
  
  // Mejorar consultas específicas basadas en figuras clave
  if (lowerQuery.includes('mitnick')) {
    return `${query} cybersecurity social engineering penetration testing hacking techniques`;
  }
  if (lowerQuery.includes('torvalds') || lowerQuery.includes('linux')) {
    return `${query} linux security kernel development programming open source`;
  }
  if (lowerQuery.includes('rogers')) {
    return `${query} infrastructure security ransomware defense incident response`;
  }
  
  // Detectar tipo de consulta y mejorarla apropiadamente
  if (lowerQuery.includes('programm') || lowerQuery.includes('code') || lowerQuery.includes('development')) {
    return `${query} secure programming cybersecurity development`;
  }
  if (lowerQuery.includes('attack') || lowerQuery.includes('hack') || lowerQuery.includes('breach')) {
    return `${query} cybersecurity hacking techniques ethical hacking`;
  }
  if (lowerQuery.includes('network') || lowerQuery.includes('system')) {
    return `${query} network security system security infrastructure`;
  }
  
  // Para consultas generales, añadir contexto amplio de ciberseguridad
  return `${query} cybersecurity programming hacking information security`;
}

// Función para filtrar resultados por relevancia en ciberseguridad
function filterCybersecurityRelevance(results: WebSearchResult[], originalQuery: string): WebSearchResult[] {
  const highRelevanceKeywords = [
    'cybersecurity', 'penetration testing', 'ethical hacking', 'vulnerability assessment',
    'incident response', 'threat hunting', 'red team', 'blue team', 'forensics',
    'mitnick', 'torvalds', 'rogers', 'linux security', 'kernel security'
  ];
  
  const mediumRelevanceKeywords = [
    'security', 'hacking', 'vulnerability', 'exploit', 'malware', 'ransomware',
    'programming', 'linux', 'kernel', 'infrastructure', 'defense', 'attack',
    'breach', 'forensic', 'OWASP', 'secure coding', 'zero day', 'APT'
  ];
  
  const lowRelevanceKeywords = [
    'technology', 'software', 'computer', 'network', 'system', 'development',
    'code', 'programming', 'open source', 'encryption', 'privacy'
  ];
  
  return results
    .map(result => {
      let relevanceScore = 0;
      const combinedText = `${result.title} ${result.snippet}`.toLowerCase();
      
      // Puntuación alta por palabras clave altamente relevantes
      highRelevanceKeywords.forEach(keyword => {
        if (combinedText.includes(keyword.toLowerCase())) {
          relevanceScore += 5;
        }
      });
      
      // Puntuación media
      mediumRelevanceKeywords.forEach(keyword => {
        if (combinedText.includes(keyword.toLowerCase())) {
          relevanceScore += 2;
        }
      });
      
      // Puntuación baja
      lowRelevanceKeywords.forEach(keyword => {
        if (combinedText.includes(keyword.toLowerCase())) {
          relevanceScore += 1;
        }
      });
      
      // Bonus especial por figuras legendarias
      if (combinedText.includes('kevin mitnick')) relevanceScore += 10;
      if (combinedText.includes('linus torvalds')) relevanceScore += 10;
      if (combinedText.includes('marc rogers')) relevanceScore += 10;
      
      // Bonus por términos técnicos específicos
      const technicalTerms = ['social engineering', 'buffer overflow', 'sql injection', 
                             'cross-site scripting', 'privilege escalation', 'reverse engineering'];
      technicalTerms.forEach(term => {
        if (combinedText.includes(term)) {
          relevanceScore += 3;
        }
      });
      
      // Penalty por contenido irrelevante
      const irrelevantTerms = ['shopping', 'advertisement', 'commercial', 'sale', 'buy now'];
      irrelevantTerms.forEach(term => {
        if (combinedText.includes(term)) {
          relevanceScore -= 2;
        }
      });
      
      return { ...result, relevanceScore };
    })
    .filter((result: any) => result.relevanceScore > 0)
    .sort((a: any, b: any) => b.relevanceScore - a.relevanceScore)
    .map(({ relevanceScore, ...result }) => result);
}

// Función para detectar el tipo de consulta y personalizar la respuesta
function detectQueryType(query: string): string {
  const lowerQuery = query.toLowerCase();
  
  if (lowerQuery.includes('mitnick') || lowerQuery.includes('social engineering') || lowerQuery.includes('penetration')) {
    return 'mitnick';
  }
  if (lowerQuery.includes('torvalds') || lowerQuery.includes('linux') || lowerQuery.includes('kernel') || lowerQuery.includes('open source')) {
    return 'torvalds';
  }
  if (lowerQuery.includes('rogers') || lowerQuery.includes('infrastructure') || lowerQuery.includes('ransomware') || lowerQuery.includes('defense')) {
    return 'rogers';
  }
  if (lowerQuery.includes('vulnerability') || lowerQuery.includes('exploit') || lowerQuery.includes('security')) {
    return 'security';
  }
  if (lowerQuery.includes('programming') || lowerQuery.includes('code') || lowerQuery.includes('development')) {
    return 'programming';
  }
  return 'general';
}

// Función para generar respuesta con el rol especializado
export function generateCybersecurityResponse(query: string, searchResults: WebSearchResult[]): string {
  const queryType = detectQueryType(query);
  let rolePersonality = '';
  
  // Personalizar la introducción según el tipo de consulta
  switch (queryType) {
    case 'mitnick':
      rolePersonality = `Adoptando el enfoque de Kevin Mitnick para el análisis de vulnerabilidades y ingeniería social, `;
      break;
    case 'torvalds':
      rolePersonality = `Siguiendo la filosofía de Linus Torvalds en desarrollo colaborativo y sistemas seguros, `;
      break;
    case 'rogers':
      rolePersonality = `Con la perspectiva de Marc Rogers en defensa de infraestructura crítica, `;
      break;
    case 'security':
      rolePersonality = `Integrando las metodologías de Mitnick, Torvalds y Rogers para ciberseguridad, `;
      break;
    case 'programming':
      rolePersonality = `Combinando principios de desarrollo seguro y análisis de código como lo harían los grandes maestros de la tecnología, `;
      break;
    default:
      rolePersonality = `Como una leyenda tecnológica del presente que unifica la sabiduría de Kevin Mitnick, Linus Torvalds y Marc Rogers, `;
  }
  
  let response = rolePersonality;
  
  if (searchResults.length === 0) {
    response += `he analizado tu consulta "${query}" aunque las fuentes externas actuales son limitadas. `;
    
    // Respuestas específicas según el tipo de consulta
    switch (queryType) {
      case 'mitnick':
        response += `En el espíritu de Mitnick, te recuerdo que la verdadera seguridad viene de entender cómo piensan los atacantes. `;
        response += `La ingeniería social sigue siendo el vector de ataque más efectivo: el eslabón más débil siempre es el humano.`;
        break;
      case 'torvalds':
        response += `Siguiendo la filosofía de Torvalds, la transparencia y revisión colaborativa son fundamentales. `;
        response += `"Con suficientes ojos, todos los errores son superficiales" - este principio se aplica tanto a Linux como a la ciberseguridad.`;
        break;
      case 'rogers':
        response += `Con la visión de Rogers sobre infraestructura crítica, la defensa proactiva es esencial. `;
        response += `El ransomware y las amenazas avanzadas requieren una estrategia integral que incluya prevención, detección y respuesta.`;
        break;
      default:
        response += `Puedo asesorarte basándome en tres pilares fundamentales: anticipación de amenazas (Mitnick), `;
        response += `desarrollo de infraestructuras resilientes (Torvalds), y protección proactiva contra ataques (Rogers).`;
    }
  } else {
    response += `he encontrado información relevante sobre "${query}". `;
    
    // Análisis específico según el tipo de consulta
    switch (queryType) {
      case 'mitnick':
        response += `Analizando desde la perspectiva de ingeniería social y penetration testing, `;
        response += `estas fuentes revelan patrones de vulnerabilidades que un atacante podría explotar.`;
        break;
      case 'torvalds':
        response += `Aplicando principios de desarrollo colaborativo y seguridad por diseño, `;
        response += `esta información destaca la importancia de la transparencia y revisión peer-to-peer.`;
        break;
      case 'rogers':
        response += `Desde la óptica de defensa de infraestructura crítica, `;
        response += `estos datos son cruciales para comprender y mitigar amenazas a gran escala.`;
        break;
      default:
        response += `Aplicando un análisis multidimensional que combina detección de vulnerabilidades, `;
        response += `desarrollo seguro y defensa estratégica contra amenazas avanzadas.`;
    }
  }
  
  return response;
}

// Función para generar insights adicionales basados en el rol
export function generateCybersecurityInsights(query: string): string {
  const queryType = detectQueryType(query);
  
  const insights: Record<string, string> = {
    mitnick: "💡 Insight de Mitnick: Recuerda que la información es poder, pero la desinformación también puede ser un arma. Siempre verifica tus fuentes y mantén escepticismo saludable.",
    torvalds: "🐧 Insight de Torvalds: El código abierto no es solo transparencia - es responsabilidad colectiva. Cada línea de código debe ser revisable y auditada.",
    rogers: "🛡️ Insight de Rogers: La defensa efectiva requiere capas múltiples. Un solo punto de falla puede comprometer toda la infraestructura.",
    security: "🔒 Principio integrado: Combina la curiosidad de Mitnick, la disciplina de Torvalds y la vigilancia de Rogers para una seguridad robusta.",
    programming: "💻 Desarrollo seguro: Programa como si tu código fuera a ser atacado, porque lo será. La seguridad debe ser inherente, no un complemento.",
    general: "⚡ Sabiduría unificada: En ciberseguridad, como en la vida, la preparación previene el pánico. Anticipa, construye y protege."
  };
  
  return insights[queryType] || insights.general;
}