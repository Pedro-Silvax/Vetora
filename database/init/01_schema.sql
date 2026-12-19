-- Esquema da base de dados Vetora
-- Corre automaticamente no primeiro arranque do contentor MySQL, sobre a base de dados

SET NAMES utf8mb4;

-- Pessoas: Funcionario e Cliente partilham a chave de Pessoa (especialização 1:1)

CREATE TABLE Pessoa (
  idPessoa      INT          NOT NULL AUTO_INCREMENT,
  nome          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  telefone      VARCHAR(20)  NULL,
  passwordHash  VARCHAR(255) NOT NULL,
  dataRegisto   DATETIME     NOT NULL,
  dataEliminacao DATETIME     NULL,
  PRIMARY KEY (idPessoa),
  UNIQUE KEY ukPessoaEmail (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE Funcionario (
  idPessoa      INT         NOT NULL,
  numeroCartao  VARCHAR(50) NOT NULL,
  cargo         VARCHAR(50) NOT NULL,
  ativo         BOOLEAN     NOT NULL DEFAULT TRUE,
  PRIMARY KEY (idPessoa),
  UNIQUE KEY ukFuncionarioCartao (numeroCartao),
  CONSTRAINT fkFuncionarioPessoa FOREIGN KEY (idPessoa) REFERENCES Pessoa (idPessoa)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE Cliente (
  idPessoa  INT         NOT NULL,
  nif       VARCHAR(20) NULL,
  lembretesDevolucao   BOOLEAN     NULL,
  atualizacoesAluguer  BOOLEAN     NULL,
  PRIMARY KEY (idPessoa),
  UNIQUE KEY ukClienteNif (nif),
  CONSTRAINT fkClientePessoa FOREIGN KEY (idPessoa) REFERENCES Pessoa (idPessoa)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Catálogo de ferramentas

CREATE TABLE Categoria (
  idCategoria  INT         NOT NULL AUTO_INCREMENT,
  nome         VARCHAR(50) NOT NULL,
  PRIMARY KEY (idCategoria),
  UNIQUE KEY ukCategoriaNome (nome)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE Ferramenta (
  idFerramenta          INT           NOT NULL AUTO_INCREMENT,
  idCategoria           INT           NOT NULL,
  nome                  VARCHAR(100)  NOT NULL,
  marca                 VARCHAR(50)   NULL,
  descricao             TEXT          NULL,
  precoDia              DECIMAL(8,2)  NOT NULL,
  valorCaucao           DECIMAL(8,2)  NOT NULL DEFAULT 0.00,
  quantidadeTotal       INT           NOT NULL DEFAULT 0,
  quantidadeDisponivel  INT           NOT NULL DEFAULT 0,
  estado                ENUM('disponivel','esgotada','indisponivel') NOT NULL DEFAULT 'disponivel',
  PRIMARY KEY (idFerramenta),
  CONSTRAINT fkFerramentaCategoria FOREIGN KEY (idCategoria) REFERENCES Categoria (idCategoria)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Cada exemplar físico de uma ferramenta do catálogo
CREATE TABLE UnidadeFerramenta (
  idUnidade      INT         NOT NULL AUTO_INCREMENT,
  idFerramenta   INT         NOT NULL,
  numeroSerie    VARCHAR(50) NOT NULL,
  estado         ENUM('disponivel','reservada','alugada','emManutencao','abatida') NOT NULL DEFAULT 'disponivel',
  dataAquisicao  DATE        NULL,
  PRIMARY KEY (idUnidade),
  UNIQUE KEY ukUnidadeNumeroSerie (numeroSerie),
  CONSTRAINT fkUnidadeFerramenta FOREIGN KEY (idFerramenta) REFERENCES Ferramenta (idFerramenta)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE Especificacao (
  idEspecificacao  INT          NOT NULL AUTO_INCREMENT,
  nome             VARCHAR(100) NOT NULL,
  unidade          VARCHAR(20)  NULL,
  PRIMARY KEY (idEspecificacao),
  UNIQUE KEY ukEspecificacaoNome (nome)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE FerramentaEspecificacao (
  idFerramenta     INT         NOT NULL,
  idEspecificacao  INT         NOT NULL,
  valor            VARCHAR(50) NOT NULL,
  ordem            INT         NULL COMMENT 'ordem de apresentação no site',
  PRIMARY KEY (idFerramenta, idEspecificacao),
  CONSTRAINT fkFerrEspFerramenta FOREIGN KEY (idFerramenta) REFERENCES Ferramenta (idFerramenta),
  CONSTRAINT fkFerrEspEspecificacao FOREIGN KEY (idEspecificacao) REFERENCES Especificacao (idEspecificacao)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE Acessorio (
  idAcessorio  INT          NOT NULL AUTO_INCREMENT,
  nome         VARCHAR(100) NOT NULL,
  PRIMARY KEY (idAcessorio),
  UNIQUE KEY ukAcessorioNome (nome)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE FerramentaAcessorio (
  idFerramenta  INT NOT NULL,
  idAcessorio   INT NOT NULL,
  quantidade    INT NOT NULL DEFAULT 1,
  PRIMARY KEY (idFerramenta, idAcessorio),
  CONSTRAINT fkFerrAcessFerramenta FOREIGN KEY (idFerramenta) REFERENCES Ferramenta (idFerramenta),
  CONSTRAINT fkFerrAcessAcessorio FOREIGN KEY (idAcessorio) REFERENCES Acessorio (idAcessorio)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Estações e cacifos

CREATE TABLE Estacao (
  idEstacao     INT          NOT NULL AUTO_INCREMENT,
  nome          VARCHAR(100) NOT NULL,
  morada        VARCHAR(255) NOT NULL,
  codigoPostal  VARCHAR(20)  NULL,
  PRIMARY KEY (idEstacao)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE Cacifo (
  idCacifo     INT  NOT NULL AUTO_INCREMENT,
  idEstacao    INT  NOT NULL,
  numeroPorta  INT  NOT NULL,
  tamanho      ENUM('P','M','G','XL') NOT NULL,
  estadoPorta  ENUM('fechada','aberta','avariada') NOT NULL DEFAULT 'fechada',
  PRIMARY KEY (idCacifo),
  UNIQUE KEY ukCacifoEstacaoPorta (idEstacao, numeroPorta),
  CONSTRAINT fkCacifoEstacao FOREIGN KEY (idEstacao) REFERENCES Estacao (idEstacao)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Uma linha por permanência de uma unidade num cacifo; dataSaida NULL = ainda lá dentro
CREATE TABLE Inventario (
  idInventario  INT      NOT NULL AUTO_INCREMENT,
  idUnidade     INT      NOT NULL,
  idCacifo      INT      NOT NULL,
  dataEntrada   DATETIME NOT NULL,
  dataSaida     DATETIME NULL COMMENT 'null = unidade atualmente dentro do cacifo',
  PRIMARY KEY (idInventario),
  CONSTRAINT fkInventarioUnidade FOREIGN KEY (idUnidade) REFERENCES UnidadeFerramenta (idUnidade),
  CONSTRAINT fkInventarioCacifo FOREIGN KEY (idCacifo) REFERENCES Cacifo (idCacifo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Alugueres e pagamentos

CREATE TABLE Seguro (
  idSeguro  INT          NOT NULL AUTO_INCREMENT,
  tipo      VARCHAR(50)  NOT NULL,
  preco     DECIMAL(8,2) NOT NULL,
  PRIMARY KEY (idSeguro)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE Aluguer (
  idAluguer                 INT           NOT NULL AUTO_INCREMENT,
  idCliente                 INT           NOT NULL,
  idSeguro                  INT           NULL,
  dataReserva               DATETIME      NOT NULL,
  dataLevantamentoPrevista  DATETIME      NOT NULL,
  dataLevantamentoReal      DATETIME      NULL,
  dataDevolucaoPrevista     DATETIME      NOT NULL,
  dataDevolucaoReal         DATETIME      NULL,
  estado                    ENUM('reservado','ativo','concluido','atrasado','cancelado') NOT NULL DEFAULT 'reservado',
  codigoAcesso              VARCHAR(20)   NOT NULL COMMENT 'Código PIN ou token do QR Code',
  numeroReferencia          VARCHAR(30)   NOT NULL,
  valorTotal                DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (idAluguer),
  UNIQUE KEY ukAluguerReferencia (numeroReferencia),
  CONSTRAINT fkAluguerCliente FOREIGN KEY (idCliente) REFERENCES Cliente (idPessoa),
  CONSTRAINT fkAluguerSeguro FOREIGN KEY (idSeguro) REFERENCES Seguro (idSeguro)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE ItemAluguer (
  idItemAluguer         INT          NOT NULL AUTO_INCREMENT,
  idAluguer             INT          NOT NULL,
  idUnidade             INT          NOT NULL,
  idCacifoLevantamento  INT          NOT NULL,
  idCacifoDevolucao     INT          NULL,
  precoDiaAplicado      DECIMAL(8,2) NOT NULL,
  PRIMARY KEY (idItemAluguer),
  UNIQUE KEY ukItemAluguerUnidade (idAluguer, idUnidade),
  CONSTRAINT fkItemAluguerAluguer FOREIGN KEY (idAluguer) REFERENCES Aluguer (idAluguer),
  CONSTRAINT fkItemAluguerUnidade FOREIGN KEY (idUnidade) REFERENCES UnidadeFerramenta (idUnidade),
  CONSTRAINT fkItemAluguerCacifoLev FOREIGN KEY (idCacifoLevantamento) REFERENCES Cacifo (idCacifo),
  CONSTRAINT fkItemAluguerCacifoDev FOREIGN KEY (idCacifoDevolucao) REFERENCES Cacifo (idCacifo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE Pagamento (
  idPagamento           INT           NOT NULL AUTO_INCREMENT,
  idAluguer             INT           NOT NULL,
  valorAluguer          DECIMAL(10,2) NOT NULL,
  metodo                ENUM('mbway','cartao','multibanco') NOT NULL,
  estado                ENUM('pendente','pago','falhado','reembolsado') NOT NULL DEFAULT 'pendente',
  dataPagamento         DATETIME      NULL,
  valorCaucao           DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  estadoCaucao          ENUM('retida','devolvidaTotal','devolvidaParcial','executada') NOT NULL DEFAULT 'retida',
  valorCaucaoDevolvido  DECIMAL(10,2) NULL,
  PRIMARY KEY (idPagamento),
  CONSTRAINT fkPagamentoAluguer FOREIGN KEY (idAluguer) REFERENCES Aluguer (idAluguer)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Eventos dos cacifos (acessos, portas e sensores). Fica depois de Aluguer por causa da FK idAluguer.
CREATE TABLE Historico (
  idHistorico   INT           NOT NULL AUTO_INCREMENT,
  idCacifo      INT           NOT NULL,
  idPessoa      INT           NULL COMMENT 'Cliente ou Funcionário que interagiu (null se for leitura automática de sensor)',
  idAluguer     INT           NULL COMMENT 'Preenchido quando o acesso pertence a um aluguer',
  tipoEvento    ENUM('acessoQrCode','acessoCodigoPin','acessoCartaoFuncionario','aberturaPorta','fechoPorta','leituraSensorPeso','leituraSensorTemperatura','alertaPortaAvariada') NOT NULL,
  valorLeitura  DECIMAL(10,2) NULL COMMENT 'Usado apenas para leituras de sensores (ex: peso em kg)',
  unidade       VARCHAR(20)   NULL COMMENT 'ex: kg, °C',
  detalhes      VARCHAR(255)  NULL COMMENT 'ex: Cartão #402 lido com sucesso, QR Code validado',
  dataHora      DATETIME      NOT NULL,
  PRIMARY KEY (idHistorico),
  KEY ixHistoricoCacifoData (idCacifo, dataHora),
  CONSTRAINT fkHistoricoCacifo FOREIGN KEY (idCacifo) REFERENCES Cacifo (idCacifo),
  CONSTRAINT fkHistoricoPessoa FOREIGN KEY (idPessoa) REFERENCES Pessoa (idPessoa),
  CONSTRAINT fkHistoricoAluguer FOREIGN KEY (idAluguer) REFERENCES Aluguer (idAluguer)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Teste e manutenção feitos pelo funcionário após a devolução

CREATE TABLE TesteDevolucao (
  idTeste        INT      NOT NULL AUTO_INCREMENT,
  idItemAluguer  INT      NOT NULL,
  idFuncionario  INT      NOT NULL,
  aprovado       BOOLEAN  NOT NULL,
  observacoes    TEXT     NULL,
  dataTeste      DATETIME NOT NULL,
  PRIMARY KEY (idTeste),
  UNIQUE KEY ukTesteItemAluguer (idItemAluguer),
  CONSTRAINT fkTesteItemAluguer FOREIGN KEY (idItemAluguer) REFERENCES ItemAluguer (idItemAluguer),
  CONSTRAINT fkTesteFuncionario FOREIGN KEY (idFuncionario) REFERENCES Funcionario (idPessoa)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE Manutencao (
  idManutencao     INT      NOT NULL AUTO_INCREMENT,
  idUnidade        INT      NOT NULL,
  idFuncionario    INT      NOT NULL,
  idTesteOrigem    INT      NULL,
  descricaoAvaria  TEXT     NOT NULL,
  dataRegisto      DATETIME NOT NULL,
  dataConclusao    DATETIME NULL,
  estadoReparacao  ENUM('aberta','emCurso','concluida') NOT NULL DEFAULT 'aberta',
  PRIMARY KEY (idManutencao),
  CONSTRAINT fkManutencaoUnidade FOREIGN KEY (idUnidade) REFERENCES UnidadeFerramenta (idUnidade),
  CONSTRAINT fkManutencaoFuncionario FOREIGN KEY (idFuncionario) REFERENCES Funcionario (idPessoa),
  CONSTRAINT fkManutencaoTeste FOREIGN KEY (idTesteOrigem) REFERENCES TesteDevolucao (idTeste)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
