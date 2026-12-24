export function getDemoPayload(year = 2026) {
  const entries = [
    // Janeiro
    { title: 'Cidade de Deus', year: 2002, watchedDate: `${year}-01-03`, rating: 5, liked: true, rewatch: true, hasReview: true, runtime: 130, director: 'Fernando Meirelles' },
    { title: 'Anatomia de uma Queda', year: 2023, watchedDate: `${year}-01-07`, rating: 4.5, liked: true, rewatch: false, hasReview: true, runtime: 151, director: 'Justine Triet' },
    { title: 'Blade Runner 2049', year: 2017, watchedDate: `${year}-01-11`, rating: 4.5, liked: true, rewatch: true, hasReview: false, runtime: 164, director: 'Denis Villeneuve' },
    { title: 'Past Lives', year: 2023, watchedDate: `${year}-01-18`, rating: 5, liked: true, rewatch: false, hasReview: true, runtime: 106, director: 'Celine Song' },
    { title: 'Central do Brasil', year: 1998, watchedDate: `${year}-01-25`, rating: 5, liked: true, rewatch: true, hasReview: false, runtime: 110, director: 'Walter Salles' },

    // Fevereiro
    { title: 'Ainda Estou Aqui', year: 2024, watchedDate: `${year}-02-02`, rating: 5, liked: true, rewatch: false, hasReview: true, runtime: 137, director: 'Walter Salles' },
    { title: 'O Brutalista', year: 2024, watchedDate: `${year}-02-08`, rating: 4, liked: false, rewatch: false, hasReview: true, runtime: 215, director: 'Brady Corbet' },
    { title: 'Anora', year: 2024, watchedDate: `${year}-02-14`, rating: 4, liked: true, rewatch: false, hasReview: false, runtime: 139, director: 'Sean Baker' },
    { title: 'O Auto da Compadecida', year: 2000, watchedDate: `${year}-02-21`, rating: 4.5, liked: true, rewatch: true, hasReview: false, runtime: 104, director: 'Guel Arraes' },

    // Março
    { title: 'Parasita', year: 2019, watchedDate: `${year}-03-01`, rating: 5, liked: true, rewatch: true, hasReview: false, runtime: 132, director: 'Bong Joon Ho' },
    { title: 'A Substância', year: 2024, watchedDate: `${year}-03-06`, rating: 4, liked: true, rewatch: false, hasReview: true, runtime: 141, director: 'Coralie Fargeat' },
    { title: 'In the Mood for Love', year: 2000, watchedDate: `${year}-03-14`, rating: 5, liked: true, rewatch: true, hasReview: true, runtime: 98, director: 'Wong Kar-wai' },
    { title: 'Taxi Driver', year: 1976, watchedDate: `${year}-03-19`, rating: 4.5, liked: true, rewatch: false, hasReview: false, runtime: 114, director: 'Martin Scorsese' },
    { title: 'Bacurau', year: 2019, watchedDate: `${year}-03-27`, rating: 4.5, liked: true, rewatch: true, hasReview: false, runtime: 131, director: 'Kleber Mendonça Filho' },

    // Abril
    { title: 'A Viagem de Chihiro', year: 2001, watchedDate: `${year}-04-04`, rating: 5, liked: true, rewatch: true, hasReview: false, runtime: 125, director: 'Hayao Miyazaki' },
    { title: 'O Poderoso Chefão', year: 1972, watchedDate: `${year}-04-12`, rating: 5, liked: true, rewatch: false, hasReview: true, runtime: 175, director: 'Francis Ford Coppola' },
    { title: 'Flow', year: 2024, watchedDate: `${year}-04-19`, rating: 4.5, liked: true, rewatch: false, hasReview: true, runtime: 85, director: 'Gints Zilbalodis' },
    { title: 'Duna: Parte Dois', year: 2024, watchedDate: `${year}-04-26`, rating: 4.5, liked: true, rewatch: true, hasReview: false, runtime: 166, director: 'Denis Villeneuve' },

    // Maio
    { title: 'Conclave', year: 2024, watchedDate: `${year}-05-03`, rating: 3.5, liked: false, rewatch: false, hasReview: false, runtime: 120, director: 'Edward Berger' },
    { title: 'Mickey 17', year: 2025, watchedDate: `${year}-05-09`, rating: 3.5, liked: true, rewatch: false, hasReview: true, runtime: 137, director: 'Bong Joon Ho' },
    { title: '2001: Uma Odisseia no Espaço', year: 1968, watchedDate: `${year}-05-16`, rating: 4.5, liked: true, rewatch: false, hasReview: false, runtime: 149, director: 'Stanley Kubrick' },
    { title: 'Oldboy', year: 2003, watchedDate: `${year}-05-22`, rating: 4.5, liked: true, rewatch: false, hasReview: false, runtime: 120, director: 'Park Chan-wook' },
    { title: 'Que Horas Ela Volta?', year: 2015, watchedDate: `${year}-05-29`, rating: 4.5, liked: true, rewatch: true, hasReview: false, runtime: 112, director: 'Anna Muylaert' },

    // Junho
    { title: 'Portrait of a Lady on Fire', year: 2019, watchedDate: `${year}-06-05`, rating: 5, liked: true, rewatch: false, hasReview: true, runtime: 122, director: 'Céline Sciamma' },
    { title: 'Sangue Negro', year: 2007, watchedDate: `${year}-06-11`, rating: 4.5, liked: true, rewatch: false, hasReview: false, runtime: 158, director: 'Paul Thomas Anderson' },
    { title: 'Lavoura Arcaica', year: 2001, watchedDate: `${year}-06-18`, rating: 4, liked: false, rewatch: false, hasReview: true, runtime: 171, director: 'Luiz Fernando Carvalho' },
    { title: 'Aftersun', year: 2022, watchedDate: `${year}-06-27`, rating: 4.5, liked: true, rewatch: true, hasReview: false, runtime: 102, director: 'Charlotte Wells' },

    // Julho (Mês mais intenso / streak!)
    { title: 'Estômago', year: 2007, watchedDate: `${year}-07-04`, rating: 4.5, liked: true, rewatch: false, hasReview: true, runtime: 113, director: 'Marcos Jorge' },
    { title: 'Pulp Fiction', year: 1994, watchedDate: `${year}-07-10`, rating: 4.5, liked: true, rewatch: true, hasReview: false, runtime: 154, director: 'Quentin Tarantino' },
    { title: 'Chinatown', year: 1974, watchedDate: `${year}-07-11`, rating: 4, liked: false, rewatch: false, hasReview: false, runtime: 130, director: 'Roman Polanski' },
    { title: 'Os Bons Companheiros', year: 1990, watchedDate: `${year}-07-12`, rating: 5, liked: true, rewatch: true, hasReview: false, runtime: 145, director: 'Martin Scorsese' },
    { title: 'Perfect Days', year: 2023, watchedDate: `${year}-07-13`, rating: 5, liked: true, rewatch: false, hasReview: true, runtime: 124, director: 'Wim Wenders' },
    { title: 'Tropa de Elite', year: 2007, watchedDate: `${year}-07-14`, rating: 4, liked: true, rewatch: true, hasReview: false, runtime: 115, director: 'José Padilha' },
    { title: 'Brilho Eterno de uma Mente sem Lembranças', year: 2004, watchedDate: `${year}-07-15`, rating: 5, liked: true, rewatch: true, hasReview: false, runtime: 108, director: 'Michel Gondry' },
    { title: 'A Chegada', year: 2016, watchedDate: `${year}-07-16`, rating: 4.5, liked: true, rewatch: true, hasReview: false, runtime: 116, director: 'Denis Villeneuve' },
    { title: 'Os Sete Samurais', year: 1954, watchedDate: `${year}-07-17`, rating: 4.5, liked: true, rewatch: false, hasReview: true, runtime: 207, director: 'Akira Kurosawa' },
    { title: 'O Fabuloso Destino de Amélie Poulain', year: 2001, watchedDate: `${year}-07-22`, rating: 4, liked: true, rewatch: false, hasReview: false, runtime: 122, director: 'Jean-Pierre Jeunet' },
    { title: 'O Homem que Copiava', year: 2003, watchedDate: `${year}-07-28`, rating: 4, liked: true, rewatch: true, hasReview: false, runtime: 123, director: 'Jorge Furtado' },
    { title: 'Mad Max: Estrada da Fúria', year: 2015, watchedDate: `${year}-07-28`, rating: 4.5, liked: true, rewatch: true, hasReview: false, runtime: 120, director: 'George Miller' },

    // Agosto
    { title: 'Clube da Luta', year: 1999, watchedDate: `${year}-08-03`, rating: 3.5, liked: false, rewatch: true, hasReview: false, runtime: 139, director: 'David Fincher' },
    { title: 'Amores Brutos', year: 2000, watchedDate: `${year}-08-09`, rating: 4.5, liked: true, rewatch: false, hasReview: false, runtime: 154, director: 'Alejandro G. Iñárritu' },
    { title: 'Onde os Fracos Não Têm Vez', year: 2007, watchedDate: `${year}-08-15`, rating: 4.5, liked: true, rewatch: false, hasReview: false, runtime: 122, director: 'Irmãos Coen' },
    { title: 'O Labirinto do Fauno', year: 2006, watchedDate: `${year}-08-24`, rating: 4.5, liked: true, rewatch: false, hasReview: false, runtime: 118, director: 'Guillermo del Toro' },

    // Setembro
    { title: 'Chungking Express', year: 1994, watchedDate: `${year}-09-02`, rating: 4.5, liked: true, rewatch: false, hasReview: true, runtime: 102, director: 'Wong Kar-wai' },
    { title: 'Marte Um', year: 2022, watchedDate: `${year}-09-08`, rating: 4.5, liked: true, rewatch: false, hasReview: true, runtime: 115, director: 'Gabriel Martins' },
    { title: 'Coringa: Delírio a Dois', year: 2024, watchedDate: `${year}-09-14`, rating: 1.5, liked: false, rewatch: false, hasReview: true, runtime: 138, director: 'Todd Phillips' },
    { title: 'O Iluminado', year: 1980, watchedDate: `${year}-09-21`, rating: 4.5, liked: true, rewatch: true, hasReview: false, runtime: 146, director: 'Stanley Kubrick' },
    { title: 'O Silêncio dos Inocentes', year: 1991, watchedDate: `${year}-09-28`, rating: 4.5, liked: true, rewatch: false, hasReview: false, runtime: 118, director: 'Jonathan Demme' },

    // Outubro
    { title: 'Corra!', year: 2017, watchedDate: `${year}-10-05`, rating: 4.5, liked: true, rewatch: true, hasReview: false, runtime: 104, director: 'Jordan Peele' },
    { title: 'Hereditário', year: 2018, watchedDate: `${year}-10-12`, rating: 4, liked: false, rewatch: false, hasReview: false, runtime: 127, director: 'Ari Aster' },
    { title: 'A Bruxa', year: 2015, watchedDate: `${year}-10-19`, rating: 4, liked: true, rewatch: false, hasReview: false, runtime: 92, director: 'Robert Eggers' },
    { title: 'Nosferatu', year: 2024, watchedDate: `${year}-10-25`, rating: 3.5, liked: false, rewatch: false, hasReview: false, runtime: 132, director: 'Robert Eggers' },
    { title: 'Pecadores', year: 2025, watchedDate: `${year}-10-31`, rating: 4.5, liked: true, rewatch: false, hasReview: true, runtime: 137, director: 'Ryan Coogler' },

    // Novembro
    { title: 'O Agente Secreto', year: 2025, watchedDate: `${year}-11-06`, rating: 5, liked: true, rewatch: false, hasReview: true, runtime: 158, director: 'Kleber Mendonça Filho' },
    { title: 'Sentimental Value', year: 2025, watchedDate: `${year}-11-12`, rating: 4.5, liked: true, rewatch: false, hasReview: true, runtime: 133, director: 'Joachim Trier' },
    { title: 'Whiplash', year: 2014, watchedDate: `${year}-11-18`, rating: 4.5, liked: true, rewatch: true, hasReview: false, runtime: 107, director: 'Damien Chazelle' },
    { title: 'Oppenheimer', year: 2023, watchedDate: `${year}-11-23`, rating: 4, liked: false, rewatch: false, hasReview: false, runtime: 180, director: 'Christopher Nolan' },
    { title: 'Retratos Fantasmas', year: 2023, watchedDate: `${year}-11-29`, rating: 4.5, liked: true, rewatch: false, hasReview: true, runtime: 93, director: 'Kleber Mendonça Filho' },

    // Dezembro
    { title: 'One Battle After Another', year: 2025, watchedDate: `${year}-12-04`, rating: 4.5, liked: true, rewatch: false, hasReview: true, runtime: 162, director: 'Paul Thomas Anderson' },
    { title: 'O Conto da Princesa Kaguya', year: 2013, watchedDate: `${year}-12-09`, rating: 5, liked: true, rewatch: false, hasReview: false, runtime: 137, director: 'Isao Takahata' },
    { title: 'Aquarius', year: 2016, watchedDate: `${year}-12-14`, rating: 4.5, liked: true, rewatch: true, hasReview: false, runtime: 146, director: 'Kleber Mendonça Filho' },
    { title: 'Marty Supreme', year: 2025, watchedDate: `${year}-12-18`, rating: 4, liked: true, rewatch: false, hasReview: true, runtime: 149, director: 'Josh Safdie' },
    { title: 'Duna: Messias', year: 2026, watchedDate: `${year}-12-20`, rating: 4.5, liked: true, rewatch: false, hasReview: true, runtime: 155, director: 'Denis Villeneuve' },
    { title: 'Cidade de Deus', year: 2002, watchedDate: `${year}-12-22`, rating: 5, liked: true, rewatch: true, hasReview: false, runtime: 130, director: 'Fernando Meirelles' },
  ].map((item) => ({
    ...item,
    slug: item.title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-'),
    filmUrl: null,
  }))

  return {
    source: 'demo',
    year,
    profile: {
      username: 'cinema_em_casa',
      displayName: 'Mariana Souza',
      avatarUrl: null,
      totalAllTimeFilms: 412,
    },
    entries,
  }
}
