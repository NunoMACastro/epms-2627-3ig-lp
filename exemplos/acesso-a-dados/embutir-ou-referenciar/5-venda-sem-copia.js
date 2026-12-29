// Coleção atracoes: o preço da montanha-russa subiu em janeiro, de 450 para 500 cêntimos
[
  { _id: ObjectId('670600000000000000000010'), nome: "Montanha-russa Vertigem", precoCentimos: 500 }
]

// Coleção vendas: uma venda de outubro, que só guarda a referência à atração
[
  {
    data: ISODate('2026-10-01T10:15:00Z'),
    linhas: [
      { atracaoId: ObjectId('670600000000000000000010'), quantidade: 2 }
    ]
  }
]
