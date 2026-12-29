import test from 'node:test'
import assert from 'node:assert/strict'
import { language, setLanguage, translate } from '../src/i18n.js'
import { createMatch, step } from '../src/combat.js'
import { choicesFor } from '../src/choices.js'
import { signatures } from '../src/signatures.js'

test('a first visit or an unrecognized preference opens the English menu', () => {
  assert.equal(language,'en')
  assert.equal(translate('人机对战'),'Solo Battle')
  assert.equal(translate('双人对战'),'Duo Battle')
  assert.equal(translate('单人练习室'),'Solo Training')
  for (const saved of [null,'','invalid']) {
    setLanguage('pt-BR')
    setLanguage(saved)
    assert.equal(translate('招式表'),'Move List')
  }
})

test('Brazilian Portuguese uses the same solo and duo naming for battles and training', () => {
  const modes = ['人机对战','双人对战','单人练习室','双人练习室']
  assert.deepEqual(modes.map(key=>translate(key,'pt-BR')),[
    'Luta solo','Luta em dupla','Treino solo','Treino em dupla',
  ])
})

test('switching languages relabels a training cue without changing the input or defense direction', () => {
  const match = createMatch('training')
  const [player, dummy] = match.players
  step(match,[{button:'trick',dir:1}])
  for (let frame=0; frame<30 && !player.hold; frame++) step(match)
  assert.equal(player.action,'negativa')
  for (const [lang, mode, name, arc] of [
    ['pt-BR','Treino em dupla','Rasteira','Baixo ↑'],
    ['zh-CN','双人练习室','扫腿','低 ↑'],
    ['en','Duo Training','Rasteira','Low ↑'],
  ]) {
    setLanguage(lang)
    assert.equal(translate('双人练习室'),mode)
    const kick = choicesFor(player,0,dummy).find(choice=>choice.key==='F')
    assert.deepEqual([kick.target,kick.name,kick.arc],['rasteira',name,arc])
  }
})

test('every fighter has a translated signature name and trigger on the selection screen', () => {
  for (const profile of signatures) {
    for (const lang of ['en','pt-BR']) {
      for (const key of [profile.title,profile.condition]) {
        const label = translate(key,lang)
        assert.ok(label && !/\p{Script=Han}/u.test(label),profile.name+' '+lang)
      }
    }
  }
})
