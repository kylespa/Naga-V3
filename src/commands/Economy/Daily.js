const { Command } = require('@sapphire/framework');

const COOLDOWN = 72000000;
const BASE_AMOUNT = 500;
const BOOST_ID = '586128911302131725';

class Dailly extends Command {
    constructor(context, options) {
        super(context, {
            ...options, 
            name: 'daily',
            aliases: [],
            description: 'Claim your daily credit reward.',
            detailedDescription: {
                'Command Forms and Arguments': 'n.daily'
            }
        });
    }

    registerApplicationCommands(registry) {
        registry.registerChatInputCommand((builder) =>
        builder
        .setName('daily')
        .setDescription('Claim your daily credit reward.')
        )
    };

    async daily(messageOrInteraction) {
        try {
            const member = messageOrInteraction.member;
            const profile = await this.container.models.get('profile').findById(member.id);

            if (!profile || profile.data.economy.wallet === null) {
                return this.container.utils.sendError(messageOrInteraction.channel, `You don't have a wallet yet! To create one, run **\`${this.container.prefix}register\`**.`)
            };

            const booster = msg.member.roles.includes(BOOST_ID);
            const now = Date.now();

            let streakReset = false;

            if (profile.data.economy.streak.timestamp !== 0 && profile.data.economy.streak.timestamp - now > 0) {
                return this.container.utils.sendError(messageOrInteraction.channel, 'You already claimed your daily reward!', {
                    messageReference: {
                        guildID: messageOrInteraction.channel.guild.id,
                        channelID: messageOrInteraction.channel.id,
                        messageID: messageOrInteraction.id
                    }
                });
            };
            
            // Reset streak if 48 hour grace period has passed
            if ((profile.data.economy.streak.timestamp * (48 * 3600000)) < now) {
                profile.data.economy.streak.current = 0;
                // streakReset = true;
            };

            if (!streakReset) {
                profile.data.economy.streak.current += 1;
            };

            if (profile.data.economy.streak.alltime < profile.data.economy.streak.current) {
                profile.data.economy.streak.alltime = profile.data.economy.streak.current;
            };

            profile.data.economy.streak.timestamp = now + COOLDOWN;
            const amount = BASE_AMOUNT + 20 * (profile.data.economy.streak.current < 25 ? profile.data.economy.streak.current : 25);

            const bonus = booster ? amount * 0.2 : 0;
            profile.data.economy.wallet = profile.data.economy.wallet + amount + bonus;

            let embed = {
                color: this.container.utils.getColor('blue'),
                description: 'You claimed your ' + amount + ' reward!' 
                + streakReset ? `\n**Streak Lost**: You haven't got your succeeding daily reward. Your streak is reset (x1).` : `\n**Streak x${profile.data.economy.streak.current}**`
                + booster ? `\n\n**Hey!** Thanks for being a booster! You recieved ` + bonus + ` bonus credits!` : `\n\n**Psssst!** Server boosters get extra rewards!`,
            }
            return profile.save().then(() => this.container.utils.sendMessage(messageOrInteraction.channel, { embeds: [embed]}));
        } catch (err) {
            return this.container.utils.sendError(messageOrInteraction.channel, `An error occurred: \`\`\`${err}\`\`\``);
        }
    }

    async messageRun(message) {
        this.daily(message);
    };

    async chatInputRun(interaction) {
        await interaction.deferReply();
        this.daily(interaction);
    };
};

module.exports = { Daily };