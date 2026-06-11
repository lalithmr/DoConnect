import React from 'react'
import QuestionDetails from './QuestionDetails'

describe('<QuestionDetails />', () => {
  it('renders', () => {
    // see: https://on.cypress.io/mounting-react
    cy.mount(<QuestionDetails />)
  })
})