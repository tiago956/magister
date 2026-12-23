/**
 * Materiais vendidos pela escola em 2027, por série (os mesmos do formulário do site,
 * trinitasvillabranca.com.br/materiais-2027). Usado para incluir itens ao editar um pedido.
 * Ao mudar a lista do site, atualize aqui também.
 */

import type { ItemPedido } from "@/lib/pedidos";

export const CATALOGO_2027: { serie: string; itens: Required<ItemPedido>[] }[] = [
  {
    "serie": "Infantil 4",
    "itens": [
      {
        "disciplina": "Matemática",
        "item": "Primeiros Números: 4-5 anos – 1º semestre",
        "editora": "Sérgio Morselli",
        "valor": 97.7
      },
      {
        "disciplina": "Matemática",
        "item": "Primeiros Números: 4-5 anos – 2º semestre",
        "editora": "Sérgio Morselli",
        "valor": 96.45
      },
      {
        "disciplina": "Português",
        "item": "Grafismo e Caligrafia: Introdução",
        "editora": "Alfa e Beto",
        "valor": 80
      },
      {
        "disciplina": "Memorização",
        "item": "Catecismo Infantil Ilustrado",
        "editora": "Pro Nobis (Editora Plenitude)",
        "valor": 40
      },
      {
        "disciplina": "Bíblia",
        "item": "Histórias da Bíblia que Toda Criança Deve Saber (lançamento no início do ano letivo)",
        "editora": "Editora Trinitas",
        "valor": 150
      },
      {
        "disciplina": "Inglês",
        "item": "ABC 123 – K4 Phonics and Numbers",
        "editora": "Abeka",
        "valor": 215.46
      }
    ]
  },
  {
    "serie": "Infantil 5",
    "itens": [
      {
        "disciplina": "Ciências",
        "item": "Esplêndida Fauna",
        "editora": "Atividades do Daniel",
        "valor": 122.4
      },
      {
        "disciplina": "Caligrafia",
        "item": "Caligrafia – Letras de Forma",
        "editora": "Alfa e Beto",
        "valor": 90
      },
      {
        "disciplina": "Matemática",
        "item": "Primeiros Números: 5-6 anos – 1º semestre",
        "editora": "Sérgio Morselli",
        "valor": 98.94
      },
      {
        "disciplina": "Matemática",
        "item": "Primeiros Números: 5-6 anos – 2º semestre",
        "editora": "Sérgio Morselli",
        "valor": 98.94
      },
      {
        "disciplina": "Memorização",
        "item": "Catecismo Infantil Ilustrado",
        "editora": "Pro Nobis (Editora Plenitude)",
        "valor": 40
      },
      {
        "disciplina": "Bíblia",
        "item": "Histórias da Bíblia que Toda Criança Deve Saber (lançamento no início do ano letivo)",
        "editora": "Editora Trinitas",
        "valor": 150
      },
      {
        "disciplina": "Inglês",
        "item": "Letters and Sounds K5",
        "editora": "Abeka",
        "valor": 211.59
      }
    ]
  },
  {
    "serie": "1º ano",
    "itens": [
      {
        "disciplina": "Ciências",
        "item": "Apostila de Ciências",
        "editora": "Editora Trinitas",
        "valor": 150.84
      },
      {
        "disciplina": "Caligrafia",
        "item": "Apostila de Caligrafia",
        "editora": "Editora Trinitas",
        "valor": 150
      },
      {
        "disciplina": "Bíblia",
        "item": "Apostila de Bíblia",
        "editora": "Editora Trinitas",
        "valor": 150
      },
      {
        "disciplina": "Memorização",
        "item": "Breve Catecismo de Westminster Ilustrado",
        "editora": "Editora Trinitas",
        "valor": 37.5
      },
      {
        "disciplina": "Inglês",
        "item": "Letters and Sounds K5",
        "editora": "Abeka",
        "valor": 211.59
      }
    ]
  },
  {
    "serie": "2º ano",
    "itens": [
      {
        "disciplina": "Caligrafia",
        "item": "Apostila de Caligrafia",
        "editora": "Editora Trinitas",
        "valor": 26.28
      },
      {
        "disciplina": "Memorização",
        "item": "Breve Catecismo de Westminster Ilustrado",
        "editora": "Editora Trinitas",
        "valor": 37.5
      },
      {
        "disciplina": "Latim",
        "item": "Material Trinitas de Latim",
        "editora": "Editora Trinitas",
        "valor": 90
      }
    ]
  },
  {
    "serie": "3º ano",
    "itens": [
      {
        "disciplina": "Memorização",
        "item": "Breve Catecismo de Westminster Ilustrado",
        "editora": "Editora Trinitas",
        "valor": 37.5
      },
      {
        "disciplina": "Latim",
        "item": "Material Trinitas de Latim",
        "editora": "Editora Trinitas",
        "valor": 90
      }
    ]
  },
  {
    "serie": "4º ano",
    "itens": [
      {
        "disciplina": "Latim",
        "item": "Material Trinitas de Latim",
        "editora": "Editora Trinitas",
        "valor": 90
      }
    ]
  },
  {
    "serie": "5º ano",
    "itens": []
  },
  {
    "serie": "6º ano",
    "itens": [
      {
        "disciplina": "História",
        "item": "Série Discernimento: Idade Antiga",
        "editora": "Silas Stein Garcia",
        "valor": 196
      },
      {
        "disciplina": "Grego",
        "item": "Alexandros (Material Trinitas)",
        "editora": "Editora Trinitas",
        "valor": 150
      },
      {
        "disciplina": "Teologia",
        "item": "Material Trinitas",
        "editora": "Editora Trinitas",
        "valor": 150
      },
      {
        "disciplina": "Filosofia",
        "item": "Apostila de Lógica",
        "editora": "Editora Trinitas",
        "valor": 120
      }
    ]
  }
];
