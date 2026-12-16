import React from 'react'
import { createAppContainer, createStackNavigator } from 'react-navigation';
import HomeScreen from '../screens/Home'

const AppNavigator = createStackNavigator({
  Home: HomeScreen,
}, {
  initialRouteName: 'Home',
})

export default createAppContainer(AppNavigator)
