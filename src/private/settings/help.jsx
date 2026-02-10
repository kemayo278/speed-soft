import React from 'react'
import SimpleLayout from '@layouts/SimpleLayout'
import Header from '@components/header'
import Collapse from '@components/CollapseSimple'
import { useTranslation } from 'react-i18next';
import Empty from '@assets/imgs/report-new-tuto.jpg'

export default function Help() {
  return (
    <SimpleLayout title="Aide et support">
      <div class="content-wrapper mt-10">
        <Header title={'Centre d\' aide '} />
        <Collapse title="Renitialiser son mot de passe">
          <p>
            Prendre le SmartPhone et Allez sur mot de passe oublié
          </p>
          <p>
            Entrez son adresse e-mail
          </p>       
          <p>
            Recupérer le code que vous avez reçu et Recopier le.
          </p>               
        </Collapse><br />            
      </div>
    </SimpleLayout>
  )
}