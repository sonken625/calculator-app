import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import App from './App'

function getDisplay() {
  return screen.getByText(/.*/, { selector: '.display-value' }).textContent
}

function clickButton(label: string) {
  return userEvent.click(screen.getByRole('button', { name: label }))
}

async function clickButtons(...labels: string[]) {
  for (const label of labels) {
    await clickButton(label)
  }
}

describe('電卓アプリ', () => {
  // ============================
  // 1. 初期表示
  // ============================
  describe('初期表示', () => {
    it('ディスプレイに "0" が表示される', () => {
      render(<App />)
      expect(getDisplay()).toBe('0')
    })

    it('全ボタンが存在する', () => {
      render(<App />)
      const expectedButtons = [
        'AC', '+/-', '%', '÷',
        '7', '8', '9', '×',
        '4', '5', '6', '-',
        '1', '2', '3', '+',
        '0', '.', '=',
      ]
      for (const label of expectedButtons) {
        expect(screen.getByRole('button', { name: label })).toBeInTheDocument()
      }
    })
  })

  // ============================
  // 2. 数字入力
  // ============================
  describe('数字入力', () => {
    it('単一の数字を入力するとディスプレイに表示される', async () => {
      render(<App />)
      await clickButton('5')
      expect(getDisplay()).toBe('5')
    })

    it('複数桁の数字を入力できる', async () => {
      render(<App />)
      await clickButtons('1', '2', '3')
      expect(getDisplay()).toBe('123')
    })

    it('初期状態の "0" が数字入力で置き換わる', async () => {
      render(<App />)
      expect(getDisplay()).toBe('0')
      await clickButton('7')
      expect(getDisplay()).toBe('7')
    })

    it('0 を連打しても "0" のまま', async () => {
      render(<App />)
      await clickButtons('0', '0', '0')
      expect(getDisplay()).toBe('0')
    })
  })

  // ============================
  // 3. 小数点入力
  // ============================
  describe('小数点入力', () => {
    it('"." を押すと "0." になる', async () => {
      render(<App />)
      await clickButton('.')
      expect(getDisplay()).toBe('0.')
    })

    it('小数点の二重入力を防止する', async () => {
      render(<App />)
      await clickButtons('1', '.', '5', '.')
      expect(getDisplay()).toBe('1.5')
    })

    it('演算子の後に "." を押すと "0." になる', async () => {
      render(<App />)
      await clickButtons('5', '+', '.')
      expect(getDisplay()).toBe('0.')
    })
  })

  // ============================
  // 4. AC（全クリア）
  // ============================
  describe('AC（全クリア）', () => {
    it('入力後に AC を押すと "0" にリセットされる', async () => {
      render(<App />)
      await clickButtons('5', '3')
      expect(getDisplay()).toBe('53')
      await clickButton('AC')
      expect(getDisplay()).toBe('0')
    })

    it('計算途中に AC を押すと全状態がリセットされる', async () => {
      render(<App />)
      await clickButtons('5', '+', '3')
      await clickButton('AC')
      expect(getDisplay()).toBe('0')
      // リセット後に新しい計算ができることを確認
      await clickButtons('2', '+', '3', '=')
      expect(getDisplay()).toBe('5')
    })
  })

  // ============================
  // 5. +/-（符号反転）
  // ============================
  describe('+/-（符号反転）', () => {
    it('正の数を負の数にする', async () => {
      render(<App />)
      await clickButton('5')
      await clickButton('+/-')
      expect(getDisplay()).toBe('-5')
    })

    it('負の数を正の数にする', async () => {
      render(<App />)
      await clickButton('5')
      await clickButton('+/-')
      expect(getDisplay()).toBe('-5')
      await clickButton('+/-')
      expect(getDisplay()).toBe('5')
    })
  })

  // ============================
  // 6. %（パーセント）
  // ============================
  describe('%（パーセント）', () => {
    it('50 → 0.5 になる', async () => {
      render(<App />)
      await clickButtons('5', '0')
      await clickButton('%')
      expect(getDisplay()).toBe('0.5')
    })

    it('100 → 1 になる', async () => {
      render(<App />)
      await clickButtons('1', '0', '0')
      await clickButton('%')
      expect(getDisplay()).toBe('1')
    })
  })

  // ============================
  // 7. 四則演算
  // ============================
  describe('四則演算', () => {
    it('加算: 2 + 3 = 5', async () => {
      render(<App />)
      await clickButtons('2', '+', '3', '=')
      expect(getDisplay()).toBe('5')
    })

    it('減算: 5 - 3 = 2', async () => {
      render(<App />)
      await clickButtons('5', '-', '3', '=')
      expect(getDisplay()).toBe('2')
    })

    it('乗算: 4 × 3 = 12', async () => {
      render(<App />)
      await clickButtons('4', '×', '3', '=')
      expect(getDisplay()).toBe('12')
    })

    it('除算: 1 0 ÷ 2 = 5', async () => {
      render(<App />)
      await clickButtons('1', '0', '÷', '2', '=')
      expect(getDisplay()).toBe('5')
    })

    it('ゼロ除算: 5 ÷ 0 = 0', async () => {
      render(<App />)
      await clickButtons('5', '÷', '0', '=')
      expect(getDisplay()).toBe('0')
    })
  })

  // ============================
  // 8. 連続演算
  // ============================
  describe('連続演算', () => {
    it('1 + 2 + 3 = 6（チェーン計算）', async () => {
      render(<App />)
      await clickButtons('1', '+', '2', '+', '3', '=')
      expect(getDisplay()).toBe('6')
    })

    it('演算子の連続押下で前回の計算が実行される', async () => {
      render(<App />)
      // 5 + 3 の後に × を押すと 8 が表示される
      await clickButtons('5', '+', '3', '×')
      expect(getDisplay()).toBe('8')
    })

    it('複合演算: 2 × 3 + 4 = 10', async () => {
      render(<App />)
      await clickButtons('2', '×', '3', '+', '4', '=')
      expect(getDisplay()).toBe('10')
    })
  })

  // ============================
  // 9. = の後の動作
  // ============================
  describe('= の後の動作', () => {
    it('結果表示後に新しい数字を入力すると新しい入力になる', async () => {
      render(<App />)
      await clickButtons('2', '+', '3', '=')
      expect(getDisplay()).toBe('5')
      await clickButton('9')
      expect(getDisplay()).toBe('9')
    })

    it('結果表示後に演算子を押すと結果を使って次の計算ができる', async () => {
      render(<App />)
      await clickButtons('2', '+', '3', '=')
      expect(getDisplay()).toBe('5')
      await clickButtons('+', '1', '=')
      expect(getDisplay()).toBe('6')
    })
  })

  // ============================
  // 10. 浮動小数点の精度
  // ============================
  describe('浮動小数点', () => {
    it('0.1 + 0.2 = 0.3（精度保証）', async () => {
      render(<App />)
      await clickButtons('0', '.', '1', '+', '0', '.', '2', '=')
      expect(getDisplay()).toBe('0.3')
    })
  })

  // ============================
  // 11. ボタンのスタイルクラス
  // ============================
  describe('ボタンのスタイル', () => {
    it('演算子ボタンに btn-operator クラスがつく', () => {
      render(<App />)
      expect(screen.getByRole('button', { name: '+' })).toHaveClass('btn-operator')
      expect(screen.getByRole('button', { name: '÷' })).toHaveClass('btn-operator')
    })

    it('機能ボタンに btn-function クラスがつく', () => {
      render(<App />)
      expect(screen.getByRole('button', { name: 'AC' })).toHaveClass('btn-function')
      expect(screen.getByRole('button', { name: '%' })).toHaveClass('btn-function')
    })

    it('0 ボタンに btn-zero クラスがつく', () => {
      render(<App />)
      expect(screen.getByRole('button', { name: '0' })).toHaveClass('btn-zero')
    })

    it('選択中の演算子に btn-active クラスがつく', async () => {
      render(<App />)
      await clickButtons('5', '+')
      expect(screen.getByRole('button', { name: '+' })).toHaveClass('btn-active')
    })
  })
})
